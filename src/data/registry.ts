import type { PublicationStatus, VehicleCapabilities, VehicleDefinition } from "@/types/vehicle";
import { bmwM4Competition } from "./definitions/bmw-m4-competition";
import { mercedesAmgGtBlackSeries } from "./definitions/mercedes-benz-amg-gt-black-series";
import { porsche911Gt3Rs } from "./definitions/porsche-911-gt3-rs";
import { assertValid, validateVehicles } from "./validateVehicles";

/**
 * Central vehicle registry: every vehicle the site knows about, one definition file each in
 * `./definitions`. Registering a vehicle does not put it on the homepage — the curated sequence
 * lives in `./showroom.ts`. To add a vehicle: add its definition file, import it here, and put
 * its optimised model at `public/models/<id>/model.glb`.
 */
const definitions: readonly VehicleDefinition[] = [porsche911Gt3Rs, bmwM4Competition, mercedesAmgGtBlackSeries];

assertValid(validateVehicles(definitions), "vehicle registry");

const byId = new Map(definitions.map((v) => [v.id, v]));

/** All registered vehicles (published and draft), in registration order. */
export const allVehicles = definitions;

export const getVehicle = (id: string): VehicleDefinition | undefined => byId.get(id);

export interface VehicleFilter {
  brand?: string;
  category?: string;
  status?: PublicationStatus;
}

/** Published vehicles (the public catalogue), optionally filtered by brand and category. */
export function getPublished(filter: Omit<VehicleFilter, "status"> = {}): VehicleDefinition[] {
  return definitions.filter(
    (v) =>
      v.status === "published" &&
      (filter.brand === undefined || v.identity.brand === filter.brand) &&
      (filter.category === undefined || v.identity.category === filter.category),
  );
}

/** What a vehicle supports, derived from its definition (never declared separately, so it cannot drift). */
export function capabilitiesOf(vehicle: VehicleDefinition): VehicleCapabilities {
  const model3D = !!vehicle.model3D;
  return { model3D, inspection: model3D && !!vehicle.model3D?.components.some((c) => !c.hidden) };
}
