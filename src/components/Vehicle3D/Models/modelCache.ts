import { Material, Mesh, Object3D, Texture, type BufferGeometry, type MeshPhysicalMaterial, type SkinnedMesh } from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";

/**
 * The single model cache and lifecycle manager for every 3D viewer (homepage showroom, overlay
 * inspector, future vehicle pages). It replaces drei's `useGLTF` cache rather than sitting beside
 * it, so each model exists once in memory.
 *
 * Ownership:
 * - A cache entry owns the ORIGINAL loaded scene and everything GPU-backed in it: geometries,
 *   materials and textures. The original is never mounted or mutated; it is only cloned.
 * - A viewer owns its INSTANCE: a cloned hierarchy (plain objects, nothing to dispose) that shares
 *   the entry's geometry, materials and textures, plus any materials it clones for itself
 *   (it disposes those, and only those, when it is done).
 * - Entry resources are disposed only when the entry is evicted: no references, past the grace
 *   period, and beyond the inactive-cache limit (least recently used first).
 *
 * Lifecycle per URL: loading → loaded (or error) → acquired (refs > 0) → released (refs = 0,
 * cached) → evicted. Requests for a URL share one load; a later request after eviction loads again.
 */

export type ModelStatus = "loading" | "loaded" | "error";

type TrackedPromise = Promise<GLTF> & { status?: "pending" | "fulfilled" | "rejected"; value?: GLTF; reason?: unknown };

interface Entry {
  url: string;
  status: ModelStatus;
  promise: TrackedPromise;
  /** Resolves when the current load settles either way (never rejects). */
  settled: Promise<void> & { status?: string };
  gltf?: GLTF;
  error?: Error;
  /** Mounted consumers holding the model. */
  refs: number;
  /** Requested ahead of use (homepage next vehicle). */
  preloaded: boolean;
  lastUsed: number;
  /** Approximate CPU-side size of geometry + decoded textures (bytes). Not exact GPU usage. */
  bytes: number;
  /** Incremented on every (re)load, so error boundaries can reset after a retry. */
  generation: number;
}

export interface CachePolicy {
  /** Released models kept for quick reuse (least recently used evicted first). */
  maxInactive: number;
  /** A released model is never evicted sooner than this (avoids reload churn when scrolling back). */
  graceMs: number;
}

const policy: CachePolicy = { maxInactive: 3, graceMs: 10_000 };
const entries = new Map<string, Entry>();
const listeners = new Set<() => void>();
const events: string[] = [];
let sweepTimer: ReturnType<typeof setTimeout> | null = null;
let generation = 0;

const dev = process.env.NODE_ENV !== "production";
const log = (event: string) => {
  if (!dev) return;
  events.push(`${new Date().toISOString().slice(11, 23)} ${event}`);
  if (events.length > 100) events.shift();
};
const notify = () => listeners.forEach((l) => l());

let loader: GLTFLoader | null = null;
/** Same pipeline as before: meshopt geometry (decoder bundled, no CDN), no Draco. */
function getLoader() {
  if (!loader) {
    loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
  }
  return loader;
}

function measure(scene: Object3D) {
  let bytes = 0;
  const seen = new Set<object>();
  scene.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const g = mesh.geometry;
    if (!seen.has(g)) {
      seen.add(g);
      for (const a of Object.values(g.attributes)) bytes += (a as { array?: ArrayLike<number> & { byteLength: number } }).array?.byteLength ?? 0;
      bytes += g.index?.array.byteLength ?? 0;
    }
    for (const t of texturesOf(mesh)) {
      if (seen.has(t)) continue;
      seen.add(t);
      const img = t.image as { width?: number; height?: number } | undefined;
      bytes += (img?.width ?? 0) * (img?.height ?? 0) * 4 * 1.33; // RGBA + mipmaps
    }
  });
  return Math.round(bytes);
}

const materialsOf = (mesh: Mesh): Material[] => (Array.isArray(mesh.material) ? mesh.material : [mesh.material]);
function texturesOf(mesh: Mesh): Texture[] {
  const out: Texture[] = [];
  for (const m of materialsOf(mesh)) for (const v of Object.values(m)) if (v instanceof Texture) out.push(v);
  return out;
}

function startLoad(entry: Entry) {
  entry.status = "loading";
  entry.error = undefined;
  entry.generation = ++generation;
  const promise = getLoader().loadAsync(entry.url) as TrackedPromise;
  promise.status = "pending";
  entry.promise = promise;
  const settled: Entry["settled"] = promise.then(
    () => undefined,
    () => undefined,
  );
  settled.status = "pending";
  void settled.then(() => {
    settled.status = "fulfilled";
  });
  entry.settled = settled;
  // Status fields let React's `use()` read a settled promise synchronously (no re-suspend).
  promise.then(
    (gltf) => {
      promise.status = "fulfilled";
      promise.value = gltf;
      if (entries.get(entry.url) !== entry || entry.promise !== promise) return disposeGLTF(gltf); // superseded
      entry.status = "loaded";
      entry.gltf = gltf;
      entry.bytes = measure(gltf.scene);
      log(`loaded ${entry.url} (~${(entry.bytes / 1048576).toFixed(1)} MB)`);
      scheduleSweep();
      notify();
    },
    (reason: unknown) => {
      promise.status = "rejected";
      promise.reason = reason;
      if (entries.get(entry.url) !== entry || entry.promise !== promise) return;
      entry.status = "error";
      entry.error = reason instanceof Error ? reason : new Error(String(reason));
      log(`error ${entry.url}: ${entry.error.message}`);
      if (dev) console.warn(`[model] failed to load ${entry.url}:`, entry.error.message);
      scheduleSweep();
      notify();
    },
  );
}

function getEntry(url: string, preload: boolean) {
  let entry = entries.get(url);
  if (!entry) {
    entry = { url, status: "loading", promise: Promise.resolve() as unknown as TrackedPromise, settled: Promise.resolve(), refs: 0, preloaded: preload, lastUsed: Date.now(), bytes: 0, generation: 0 };
    entries.set(url, entry);
    log(`${preload ? "preload" : "request"} ${url}`);
    startLoad(entry);
    notify();
  }
  entry.lastUsed = Date.now();
  return entry;
}

/** Disposes everything GPU-backed in an original loaded scene. Only called for evicted entries. */
function disposeGLTF(gltf: GLTF) {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  const textures = new Set<Texture>();
  gltf.scene.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    geometries.add(mesh.geometry);
    for (const m of materialsOf(mesh)) materials.add(m);
    for (const t of texturesOf(mesh)) textures.add(t);
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
  textures.forEach((t) => {
    t.dispose();
    (t.image as { close?: () => void } | undefined)?.close?.(); // free decoded ImageBitmaps
  });
}

function evict(entry: Entry) {
  entries.delete(entry.url);
  if (entry.gltf) disposeGLTF(entry.gltf);
  log(`evict ${entry.url}`);
}

/** Removes failed entries nobody uses, then least-recently-used released models beyond the limit. */
function sweep() {
  sweepTimer = null;
  const now = Date.now();
  let changed = false;
  const inactive: Entry[] = [];
  for (const e of entries.values()) {
    if (e.refs > 0 || e.status === "loading") continue;
    if (e.status === "error") {
      entries.delete(e.url);
      log(`drop failed ${e.url}`);
      changed = true;
    } else inactive.push(e);
  }
  inactive.sort((a, b) => b.lastUsed - a.lastUsed); // most recent first
  let next = Infinity;
  for (const e of inactive.slice(policy.maxInactive)) {
    const age = now - e.lastUsed;
    if (age >= policy.graceMs) {
      evict(e);
      changed = true;
    } else next = Math.min(next, policy.graceMs - age);
  }
  if (next !== Infinity) scheduleSweep(next);
  if (changed) notify();
}

function scheduleSweep(delay = policy.graceMs) {
  if (sweepTimer !== null) clearTimeout(sweepTimer);
  sweepTimer = setTimeout(sweep, delay);
}

export const modelCache = {
  /** Starts (or joins) the load for a URL and returns its promise (stable until a retry). */
  load: (url: string): Promise<GLTF> => getEntry(url, false).promise,
  /** Loads ahead of use without holding a reference. */
  preload(url: string) {
    void getEntry(url, true).promise.catch(() => {});
  },
  /**
   * Holds the model while a viewer uses it; returns an idempotent release. Safe to call while
   * the load is pending; a held model is never evicted.
   */
  acquire(url: string) {
    const entry = getEntry(url, false);
    entry.refs++;
    entry.preloaded = false;
    log(`acquire ${url} → ${entry.refs}`);
    notify();
    let released = false;
    return () => {
      if (released) return;
      released = true;
      const current = entries.get(url);
      if (current !== entry) return; // retried/evicted meanwhile: that entry's count was not ours
      entry.refs = Math.max(0, entry.refs - 1);
      entry.lastUsed = Date.now();
      log(`release ${url} → ${entry.refs}`);
      if (entry.refs === 0) scheduleSweep(0);
      notify();
    };
  },
  /** Reloads a failed model (references held by mounted viewers are kept). */
  retry(url: string) {
    const entry = entries.get(url);
    if (!entry) return;
    if (entry.status !== "error") return;
    log(`retry ${url}`);
    startLoad(entry);
    notify();
  },
  /**
   * Starts (or joins) the load and returns a promise that resolves when it settles, success or
   * failure. For viewers that must not throw on failure (inside an R3F canvas a caught error is
   * still reported as uncaught): suspend on this, then check `status`.
   */
  settled: (url: string): Promise<void> => getEntry(url, false).settled,
  status: (url: string): ModelStatus | "idle" => entries.get(url)?.status ?? "idle",
  error: (url: string) => entries.get(url)?.error?.message,
  generation: (url: string) => entries.get(url)?.generation ?? 0,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  configure(next: Partial<CachePolicy>) {
    Object.assign(policy, next);
    scheduleSweep(0);
  },
  /** Development diagnostics (exposed as `window.__modelCache`). Sizes are approximate. */
  snapshot() {
    return {
      policy: { ...policy },
      entries: [...entries.values()].map((e) => ({
        url: e.url,
        status: e.status,
        refs: e.refs,
        preloaded: e.preloaded,
        idleMs: e.refs ? 0 : Date.now() - e.lastUsed,
        approxMB: +(e.bytes / 1048576).toFixed(1),
        error: e.error?.message,
      })),
      events: [...events],
    };
  },
};

/**
 * An independent hierarchy for one viewer: transforms, parents and per-object flags are its own;
 * geometry, materials and textures stay shared with the cached original (never mutated).
 * Skinned models use SkeletonUtils so bones and skeletons are rebound to the clone's own bones.
 */
export function instantiate(gltf: GLTF): Object3D {
  let skinned = false;
  gltf.scene.traverse((o) => {
    if ((o as SkinnedMesh).isSkinnedMesh) skinned = true;
  });
  // Names, hierarchy and userData (glTF extras) are copied by both clone paths.
  return skinned ? cloneSkinned(gltf.scene) : gltf.scene.clone(true);
}

/**
 * Low-power viewers render glass without the transmission pass. That is a viewer-specific change,
 * so it is made on materials cloned for this instance (textures stay shared) — the cached
 * originals, and any other viewer of the same model, are untouched. Returns an undo that restores
 * the shared materials and disposes the clones (only the clones).
 */
export function applyLowPowerMaterials(instance: Object3D): () => void {
  const swaps: { mesh: Mesh; original: Mesh["material"] }[] = [];
  const clones = new Map<Material, Material>();
  instance.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (!list.some((m) => ((m as MeshPhysicalMaterial).transmission ?? 0) > 0)) return;
    const swap = (m: Material) => {
      if (((m as MeshPhysicalMaterial).transmission ?? 0) <= 0) return m;
      let c = clones.get(m);
      if (!c) {
        c = m.clone();
        (c as MeshPhysicalMaterial).transmission = 0;
        clones.set(m, c);
      }
      return c;
    };
    swaps.push({ mesh, original: mesh.material });
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material);
  });
  return () => {
    for (const { mesh, original } of swaps) mesh.material = original;
    clones.forEach((c) => c.dispose());
  };
}

if (dev && typeof window !== "undefined") Object.assign(window, { __modelCache: { ...modelCache, instantiate, applyLowPowerMaterials } });
