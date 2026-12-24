import type { VehicleDefinition } from "@/types/vehicle";
import type { ComponentFocus, ResolvedComponent, VehicleModelConfig } from "@/types/vehicleModel";
import { COMPONENT_CATALOGUE } from "./componentCatalogue";

/** Presentation defaults shared by every vehicle (a definition states only what differs). */
export const MODEL_DEFAULTS = {
  rotationY: 0,
  scale: 1,
  camera: { azimuth: 38, polar: 76 },
} as const;

/** Production GLB location; by convention `/models/<id>/model.glb` unless the definition overrides it. */
export const modelSrc = (vehicle: VehicleDefinition) =>
  vehicle.model3D ? (vehicle.model3D.src ?? `/models/${vehicle.id}/model.glb`) : undefined;

/** Drops undefined values so merged focus objects compare and serialise cleanly. */
const defined = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

/**
 * Runtime 3D configuration for a vehicle: catalogue defaults merged with the vehicle's overrides.
 * Component order is the declaration order (ties in mesh priority go to the later entry);
 * carousel order is decided separately by `displayOrder`.
 */
export function resolveModel3D(vehicle: VehicleDefinition): VehicleModelConfig | undefined {
  const model = vehicle.model3D;
  const src = modelSrc(vehicle);
  if (!model || !src) return undefined;
  const components: ResolvedComponent[] = model.components.map((entry) => {
    const base = COMPONENT_CATALOGUE[entry.key];
    const focus: ComponentFocus = defined({ ...base.focus, ...entry.focus, spotlight: entry.spotlight });
    return defined({
      key: entry.key,
      group: base.group,
      label: entry.label ?? base.label,
      description: entry.description ?? ("description" in base ? base.description : undefined),
      select: entry.select,
      focus,
      priority: entry.priority ?? base.priority,
      displayOrder: entry.displayOrder ?? base.displayOrder,
      hidden: entry.hidden ?? false,
    });
  });
  return defined({
    src,
    rotationY: model.rotationY ?? MODEL_DEFAULTS.rotationY,
    scale: model.scale ?? MODEL_DEFAULTS.scale,
    camera: model.camera ?? { ...MODEL_DEFAULTS.camera },
    exposure: model.exposure,
    spotlight: model.spotlight,
    wheels: model.wheels,
    components,
    limitations: model.limitations ?? [],
  });
}
