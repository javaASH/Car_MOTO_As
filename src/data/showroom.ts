import type { VehicleDefinition } from "@/types/vehicle";
import { getVehicle } from "./registry";
import { assertValid, validateShowroom } from "./validateVehicles";

/**
 * The homepage's curated cinematic sequence, in exhibition order. Independent of the registry:
 * a registered vehicle appears here only when its id is listed.
 */
export const homepageShowroom = {
  vehicles: ["porsche-911-gt3-rs", "bmw-m4-competition", "mercedes-benz-amg-gt-black-series"],
} as const satisfies { vehicles: readonly string[] };

assertValid(validateShowroom(homepageShowroom.vehicles, getVehicle), "homepage showroom");

/** Showroom vehicles in sequence order (ids are validated above). */
export const getShowroomVehicles = (): VehicleDefinition[] => homepageShowroom.vehicles.map((id) => getVehicle(id) as VehicleDefinition);
