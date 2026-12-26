"use client";

import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ACESFilmicToneMapping } from "three";
import { getVehicleModel } from "@/data/vehicleModels";
import StudioLighting from "../Lighting/StudioLighting";
import InspectionLighting from "../Inspection/InspectionLighting";
import ModelGate from "../Models/ModelGate";
import { modelCache } from "../Models/modelCache";
import { showroom, useShowroom } from "../showroomStore";
import ShowroomRig from "./ShowroomRig";
import StudioFloor from "./StudioFloor";
import ShowroomVehicle, { isProxyShown, type VehicleProxy } from "./ShowroomVehicle";
import { RuntimeContext, createRuntime } from "./showroomContext";

export interface ShowroomVehicleInput {
  id: string;
  url: string;
  /** Ground line of the 2D render (fraction of its height). */
  ground: number;
}

interface ShowroomCanvasProps {
  vehicles: readonly ShowroomVehicleInput[];
  /** The pinned showroom section that contains the 2D proxies. */
  root: HTMLElement;
  reducedMotion: boolean;
  lowPower: boolean;
}

/** Range of showroom indices whose 2D figure the timeline currently shows ([first, last]). */
type Range = readonly [number, number];

/**
 * Watches which vehicles the scroll timeline is showing (read-only: it never touches GSAP) and
 * reports changes of that range. Frozen while inspecting, when scrolling is locked anyway.
 */
function VisibleRange({ figures, onChange }: { figures: readonly HTMLElement[]; onChange: (range: Range) => void }) {
  const last = useRef("");
  useFrame(() => {
    if (showroom.get().inspecting) return;
    let lo = -1;
    let hi = -1;
    figures.forEach((f, i) => {
      if (!isProxyShown(f)) return;
      if (lo < 0) lo = i;
      hi = i;
    });
    if (lo < 0) return; // between states (e.g. during a refresh): keep the current window
    const key = `${lo}:${hi}`;
    if (key === last.current) return;
    last.current = key;
    onChange([lo, hi]);
  });
  return null;
}

/**
 * A vehicle whose model fails to load renders nothing: its 2D render stays in place (it is only
 * hidden once the model is ready) and its inspect button opens the overlay viewer, which explains
 * the failure and offers a retry. Resets when that model later loads successfully.
 */
class VehicleErrorBoundary extends Component<{ id: string; resetKey: number; children: ReactNode }, { failed: boolean; key: number }> {
  state = { failed: false, key: this.props.resetKey };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  static getDerivedStateFromProps(props: { resetKey: number }, state: { failed: boolean; key: number }) {
    return props.resetKey !== state.key ? { failed: false, key: props.resetKey } : null;
  }
  componentDidCatch(error: Error) {
    showroom.setFailed(this.props.id, error.message);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Changes only when the model at `url` has (re)loaded successfully — never while it is failing. */
const useLoadedGeneration = (url: string) =>
  useSyncExternalStore(
    modelCache.subscribe,
    () => (modelCache.status(url) === "loaded" ? modelCache.generation(url) : -1),
    () => -1,
  );

function GuardedVehicle({ id, url, children }: { id: string; url: string; children: ReactNode }) {
  const resetKey = useLoadedGeneration(url);
  const failed = useShowroom((s) => id in s.failed);
  const status = useSyncExternalStore(modelCache.subscribe, () => modelCache.status(url), () => "idle");
  const onError = useCallback((message: string) => showroom.setFailed(id, message), [id]);
  // Failed: render nothing (the 2D render stays) and do not request it again from here until it
  // has loaded elsewhere (e.g. a retry in the overlay viewer) — a missing file is never re-fetched in a loop.
  if (failed && status !== "loaded") return null;
  return (
    <VehicleErrorBoundary id={id} resetKey={resetKey}>
      <Suspense fallback={null}>
        <ModelGate url={url} onError={onError}>
          {children}
        </ModelGate>
      </Suspense>
    </VehicleErrorBoundary>
  );
}

/**
 * The homepage's single WebGL canvas. Only a window of the curated sequence is mounted: the
 * vehicles on screen plus one on each side (the next one is preloaded; the previous one stays for
 * scrolling back). Vehicles that leave the window release their model to the shared cache, which
 * keeps recently used models for quick return. The visible vehicles load first. Mounted vehicles
 * follow their 2D proxies and switch to in-place inspection through the showroom store.
 */
export default function ShowroomCanvas({ vehicles, root, reducedMotion, lowPower }: ShowroomCanvasProps) {
  const runtime = useMemo(() => createRuntime(), []);
  const [range, setRange] = useState<Range>([0, 0]);
  const ready = useShowroom((s) => s.ready);
  const failed = useShowroom((s) => s.failed);
  const [onScreen, setOnScreen] = useState(true);

  const proxies = useMemo(() => {
    const list: (VehicleProxy & { ground: number })[] = [];
    vehicles.forEach((v) => {
      const sceneEl = root.querySelector<HTMLElement>(`[data-scene][data-vehicle="${v.id}"]`);
      const figure = sceneEl?.querySelector<HTMLElement>('[data-layer="vehicle"]');
      const config = getVehicleModel(v.id);
      if (sceneEl && figure && config) list.push({ id: v.id, url: v.url, config, figure, sceneEl, ground: v.ground });
    });
    return list;
  }, [vehicles, root]);

  const reference = useMemo(() => {
    const first = root.querySelector<HTMLElement>('[data-scene="0"] [data-layer="vehicle"]');
    const ground = vehicles[0]?.ground ?? 0.9;
    return first ? { figure: first, ground } : null;
  }, [root, vehicles]);

  const figures = useMemo(() => proxies.map((p) => p.figure), [proxies]);
  // The window follows the timeline from the first rendered frame (VisibleRange reports it).

  // Window: visible vehicles ±1. Neighbours mount only once the visible ones are ready (or failed),
  // so the vehicle on screen always loads first.
  const first = Math.max(0, range[0] - 1);
  const last = Math.min(proxies.length - 1, range[1] + 1);
  const visibleSettled = proxies.slice(range[0], range[1] + 1).every((p) => p.id in ready || p.id in failed);

  // Render only while the showroom is on screen.
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    io.observe(root);
    return () => io.disconnect();
  }, [root]);

  useEffect(() => {
    showroom.setMounted(true);
    // Development-only handle for browser QA scripts.
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __showroom: { store: showroom, runtime } });
    return () => showroom.setMounted(false);
  }, [runtime]);

  if (!reference) return null;

  return (
    <Canvas
      frameloop={onScreen ? "always" : "never"}
      dpr={lowPower ? [1, 1.5] : [1, 1.75]}
      gl={{ alpha: true, antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 0.95, powerPreference: "high-performance" }}
      camera={{ fov: 20, near: 0.1, far: 200, position: [0, 2, 15] }}
      style={{ background: "transparent" }}
    >
      <RuntimeContext value={runtime}>
        <StudioLighting mode={runtime.mode} dim={runtime.dim} exposure={runtime.exposure} />
        <InspectionLighting reducedMotion={reducedMotion} />
        <StudioFloor reducedMotion={reducedMotion} />
        <ShowroomRig reference={reference} reducedMotion={reducedMotion} />
        <VisibleRange figures={figures} onChange={setRange} />
        {proxies.map((proxy, i) =>
          i >= first && i <= last && ((i >= range[0] && i <= range[1]) || visibleSettled) ? (
            <GuardedVehicle key={proxy.id} id={proxy.id} url={proxy.url}>
              <ShowroomVehicle proxy={proxy} lowPower={lowPower} arrive={i === 0 && !reducedMotion} />
            </GuardedVehicle>
          ) : null,
        )}
      </RuntimeContext>
    </Canvas>
  );
}
