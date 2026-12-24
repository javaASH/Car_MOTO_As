import type { Vehicle, VehicleDefinition } from "@/types/vehicle";
import { getVehicle } from "./registry";
import { modelSrc } from "./resolveModel";
import { getShowroomVehicles } from "./showroom";

/**
 * Compatibility adapter (Phase 5.2). The source of truth is the registry (`./registry.ts`) and the
 * curated showroom (`./showroom.ts`); this module keeps the original flat `Vehicle` exports for
 * the existing homepage components until they move to `VehicleDefinition`.
 */
export function toLegacyVehicle(v: VehicleDefinition): Vehicle {
  return {
    id: v.id,
    brand: v.identity.brand,
    model: v.identity.model,
    category: v.identity.category,
    tagline: v.identity.tagline,
    heroImage: v.media.hero,
    model3DPath: modelSrc(v),
    engine: v.specs.engine,
    horsepower: v.specs.horsepower,
    torque: v.specs.torque,
    acceleration: v.specs.acceleration,
    transmission: v.specs.transmission,
    availableColors: [...v.colors],
    specStatus: v.specs.status,
  };
}

/** The homepage sequence (curated showroom order), in the original flat shape. */
export const vehicles: readonly Vehicle[] = getShowroomVehicles().map(toLegacyVehicle);

export const featuredVehicleIndex = 0;

export function getVehicleById(id: string): Vehicle | undefined {
  const v = getVehicle(id);
  return v && toLegacyVehicle(v);
}
