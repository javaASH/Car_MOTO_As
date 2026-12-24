import { Box3, Group, Mesh, Object3D, PropertyBinding, Vector3, type Material } from "three";
import type { ComponentFocus, MeshSelector, ResolvedComponent, VehicleComponentKey, VehicleModelConfig } from "@/types/vehicleModel";

export interface PreparedComponent {
  key: VehicleComponentKey;
  label: string;
  description?: string;
  focus?: ComponentFocus;
  /** Every mesh its selector matched — used for bounds and framing (context). */
  meshes: Mesh[];
  /** Meshes this component owns after priority resolution — the ones that select it when clicked. */
  owned: Mesh[];
  displayOrder: number;
  /** Bounds in the vehicle group's space (after grounding). */
  box: Box3;
  /** Separate instances of the component (each wheel, each headlight); the one nearest the camera is used. */
  anchors: Box3[];
}

export interface PreparedVehicle {
  /** Wheel pivot groups, centred on each hub; rotate around local X to roll. */
  wheels: Group[];
  /** Rolling radius in metres (from the tyre bounds). */
  wheelRadius: number;
  /** Mesh → component lookup for picking with real raycast hits. */
  componentOf: Map<Mesh, VehicleComponentKey>;
  components: PreparedComponent[];
  /** Overall bounds in the vehicle group's space; min.y is 0 (tyres on the floor). */
  box: Box3;
  /** Selector entries that matched nothing — reported, never silently ignored. */
  missing: string[];
}

const materialsOf = (mesh: Mesh): Material[] => (Array.isArray(mesh.material) ? mesh.material : [mesh.material]);

/** GLTFLoader sanitises node names (spaces → "_", dots removed), so compare in that form. */
const sanitize = (name: string) => PropertyBinding.sanitizeNodeName(name);

export function selectMeshes(root: Object3D, selector: MeshSelector, missing?: string[]): Mesh[] {
  const found = new Set<Mesh>();
  for (const name of selector.nodes ?? []) {
    const node = root.getObjectByName(sanitize(name));
    if (!node) { missing?.push(`node "${name}"`); continue; }
    node.traverse((o) => { if ((o as Mesh).isMesh) found.add(o as Mesh); });
  }
  for (const name of selector.materials ?? []) {
    let hit = false;
    root.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh && materialsOf(mesh).some((m) => m.name === name)) { found.add(mesh); hit = true; }
    });
    if (!hit) missing?.push(`material "${name}"`);
  }
  return [...found];
}

const boxOf = (objects: Object3D[]) => {
  const box = new Box3();
  for (const o of objects) box.expandByObject(o, true);
  return box;
};

/**
 * Groups wheel meshes into one pivot per hub. Meshes are clustered by which corner of the car
 * they sit in, so it works the same for named (BMW, Mercedes) and material-selected (Porsche)
 * wheels, and pivots land on the real hub even when a mesh's own origin is elsewhere.
 */
function buildWheelPivots(root: Object3D, meshes: Mesh[], carBox: Box3): Group[] {
  const centre = carBox.getCenter(new Vector3());
  const corners = new Map<string, Mesh[]>();
  for (const mesh of meshes) {
    const c = new Box3().setFromObject(mesh, true).getCenter(new Vector3());
    const key = `${c.x < centre.x ? "R" : "L"}${c.z < centre.z ? "rear" : "front"}`;
    corners.set(key, [...(corners.get(key) ?? []), mesh]);
  }
  const pivots: Group[] = [];
  for (const [key, group] of corners) {
    const hub = boxOf(group).getCenter(new Vector3());
    const pivot = new Group();
    pivot.name = `wheel-pivot-${key}`;
    pivot.position.copy(root.worldToLocal(hub.clone()));
    root.add(pivot);
    pivot.updateMatrixWorld(true);
    for (const mesh of group) pivot.attach(mesh); // keeps world transform
    pivots.push(pivot);
  }
  return pivots;
}

/** Groups meshes that sit together (within `radius` metres) — e.g. tyre, rim and disc of one wheel. */
function clusters(meshes: Mesh[], radius = 0.45): Box3[] {
  const groups: { centre: Vector3; meshes: Mesh[] }[] = [];
  for (const mesh of meshes) {
    const c = new Box3().setFromObject(mesh, true).getCenter(new Vector3());
    const group = groups.find((g) => g.centre.distanceTo(c) < radius);
    if (group) group.meshes.push(mesh);
    else groups.push({ centre: c, meshes: [mesh] });
  }
  return groups.map((g) => boxOf(g.meshes));
}

/**
 * One-time preparation of a loaded vehicle scene (idempotent: the GLTF cache may hand back the
 * same scene again). Grounds the tyres on y = 0, centres the car on the wheelbase, builds wheel
 * pivots and resolves the component map. Never edits geometry or materials.
 */
export function prepareVehicle(scene: Object3D, config: VehicleModelConfig): PreparedVehicle {
  const cached = scene.userData.motionPrepared as PreparedVehicle | undefined;
  if (cached) return cached;

  scene.scale.setScalar(config.scale);
  scene.rotation.y = (config.rotationY * Math.PI) / 180;
  scene.updateMatrixWorld(true);

  const missing: string[] = [];
  const wheelMeshes = selectMeshes(scene, config.wheels, missing);

  // Centre on the wheelbase and stand on the tyres (not on stray low geometry).
  const carBox = new Box3().setFromObject(scene, true);
  const tyreBox = wheelMeshes.length ? boxOf(wheelMeshes) : carBox;
  const centre = tyreBox.getCenter(new Vector3());
  scene.position.x -= centre.x;
  scene.position.z -= centre.z;
  scene.position.y -= tyreBox.min.y;
  scene.updateMatrixWorld(true);

  // Resolve components before the wheel pivots move meshes out of their original parent nodes.
  const selected = config.components.map((entry) => ({ entry, meshes: selectMeshes(scene, entry.select, missing) }));

  // Mesh ownership: the highest priority wins; on a tie the later entry wins. Deterministic and
  // independent of the carousel order.
  const owner = new Map<Mesh, ResolvedComponent>();
  for (const { entry, meshes } of selected) {
    for (const mesh of meshes) {
      const current = owner.get(mesh);
      if (!current || entry.priority >= current.priority) owner.set(mesh, entry);
    }
  }

  const box = new Box3().setFromObject(scene, true);
  const wheels = buildWheelPivots(scene, wheelMeshes, box);
  scene.updateMatrixWorld(true);

  // Offered components: not hidden, and owning at least one mesh (so a carousel entry can
  // always also be picked on the car). Hidden ones keep their meshes out of broader parts.
  const components: PreparedComponent[] = [];
  for (const { entry, meshes } of selected) {
    const owned = meshes.filter((m) => owner.get(m) === entry);
    if (entry.hidden || !owned.length) continue;
    components.push({
      key: entry.key,
      label: entry.label,
      description: entry.description,
      focus: entry.focus,
      meshes,
      owned,
      displayOrder: entry.displayOrder,
      box: boxOf(meshes),
      anchors: clusters(meshes),
    });
  }
  // Stable sort: equal displayOrder keeps declaration order.
  components.sort((a, b) => a.displayOrder - b.displayOrder);

  const componentOf = new Map<Mesh, VehicleComponentKey>();
  for (const c of components) for (const m of c.owned) componentOf.set(m, c.key);

  if (process.env.NODE_ENV !== "production" && missing.length) {
    console.warn(`[vehicle] ${config.src}: selectors matched nothing`, missing);
  }

  const wheelRadius = wheelMeshes.length ? (tyreBox.max.y - tyreBox.min.y) / 2 : 0.33;
  const prepared: PreparedVehicle = { wheels, wheelRadius, componentOf, components, box, missing };
  scene.userData.motionPrepared = prepared;
  return prepared;
}
