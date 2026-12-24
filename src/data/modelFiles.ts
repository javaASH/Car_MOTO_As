import { existsSync } from "node:fs";
import { join } from "node:path";
import type { VehicleDefinition } from "@/types/vehicle";
import { modelSrc } from "./resolveModel";
import { assertValid } from "./validateVehicles";

/**
 * Server-only: every registered 3D model must exist in `public/`. Called from the homepage server
 * component, so a missing GLB fails the production build (prerender) instead of the visitor's load.
 */
export function assertModelFiles(vehicles: readonly VehicleDefinition[]) {
  const errors = vehicles.flatMap((v) => {
    const src = modelSrc(v);
    return src && !existsSync(join(process.cwd(), "public", src)) ? [`vehicle "${v.id}": model file not found at public${src}`] : [];
  });
  assertValid(errors, "model references");
}
