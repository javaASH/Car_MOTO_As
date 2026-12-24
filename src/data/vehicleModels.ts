import type { VehicleModelConfig } from "@/types/vehicleModel";
import { allVehicles } from "./registry";
import { resolveModel3D } from "./resolveModel";

/**
 * Compatibility adapter (Phase 5.2): resolved 3D configuration keyed by vehicle id, derived from
 * the registry definitions (`./definitions/<id>.ts`). Objects are created once, so they are stable
 * references for memoised consumers.
 */
export const vehicleModels: Readonly<Record<string, VehicleModelConfig>> = Object.fromEntries(
  allVehicles.flatMap((v) => {
    const config = resolveModel3D(v);
    return config ? [[v.id, config]] : [];
  }),
);

export const getVehicleModel = (vehicleId: string): VehicleModelConfig | undefined => vehicleModels[vehicleId];
