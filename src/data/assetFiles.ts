import { existsSync } from "node:fs";
import { join } from "node:path";
import type { VehicleDefinition, VehicleImage } from "@/types/vehicle";
import { modelSrc } from "./resolveModel";
import { assertValid } from "./validateVehicles";

const exists = (publicPath: string) => existsSync(join(process.cwd(), "public", publicPath));

/** Every image a vehicle references: hero, thumbnail and gallery. */
export function imagesOf(v: VehicleDefinition): VehicleImage[] {
  const { hero, thumbnail, gallery } = v.media;
  return [hero, ...(thumbnail ? [thumbnail] : []), ...(gallery?.exterior ?? []), ...(gallery?.interior ?? []), ...(gallery?.detail ?? [])];
}

/**
 * Server-only: every registered 3D model and image must exist in `public/`. Called from server
 * pages, so a missing file fails the production build (prerender) instead of the visitor's load.
 */
export function assertAssetFiles(vehicles: readonly VehicleDefinition[]) {
  const errors = vehicles.flatMap((v) => {
    const src = modelSrc(v);
    const missingModel = src && !exists(src) ? [`vehicle "${v.id}": model file not found at public${src}`] : [];
    const missingImages = imagesOf(v)
      .filter((img) => !exists(img.src))
      .map((img) => `vehicle "${v.id}": image not found at public${img.src}`);
    return [...missingModel, ...missingImages];
  });
  assertValid(errors, "asset references");
}
