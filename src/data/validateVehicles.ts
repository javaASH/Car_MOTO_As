import type { VehicleDefinition } from "@/types/vehicle";
import type { ComponentEntry, MeshSelector } from "@/types/vehicleModel";
import { isComponentKey } from "./componentCatalogue";

/**
 * Configuration checks for the vehicle registry and the curated showroom. They run when the data
 * modules load, so an invalid entry fails `next build` (and the dev server) with a clear message
 * instead of rendering a broken vehicle. Selectors that match nothing in the model can only be
 * found once it is loaded — `prepareVehicle` warns about those in development.
 */

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const finite = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);
const text = (s: unknown) => typeof s === "string" && s.trim().length > 0;

function checkSelector(selector: MeshSelector | undefined, where: string, errors: string[]) {
  const names = [...(selector?.nodes ?? []), ...(selector?.materials ?? [])];
  if (!names.length) errors.push(`${where}: selector has no nodes or materials`);
  if (names.some((n) => !text(n))) errors.push(`${where}: selector contains an empty name`);
}

function checkComponent(entry: ComponentEntry, where: string, errors: string[]) {
  checkSelector(entry.select, where, errors);
  const f = entry.focus ?? {};
  if (f.azimuth !== undefined && !finite(f.azimuth)) errors.push(`${where}: focus.azimuth must be a number`);
  if (f.elevation !== undefined && !(finite(f.elevation) && f.elevation >= -90 && f.elevation <= 90)) errors.push(`${where}: focus.elevation must be within -90…90`);
  if (f.context !== undefined && !(finite(f.context) && f.context > 0)) errors.push(`${where}: focus.context must be > 0`);
  if (f.frame !== undefined && f.frame !== "nearest" && f.frame !== "whole") errors.push(`${where}: focus.frame must be "nearest" or "whole"`);
  if (entry.spotlight !== undefined && !(finite(entry.spotlight) && entry.spotlight >= 0)) errors.push(`${where}: spotlight must be ≥ 0`);
  if (entry.priority !== undefined && !finite(entry.priority)) errors.push(`${where}: priority must be a number`);
  if (entry.displayOrder !== undefined && !finite(entry.displayOrder)) errors.push(`${where}: displayOrder must be a number`);
  if (entry.label !== undefined && !text(entry.label)) errors.push(`${where}: label is empty`);
}

export function validateVehicles(vehicles: readonly VehicleDefinition[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const v of vehicles) {
    const at = `vehicle "${v.id}"`;
    if (!ID.test(v.id)) errors.push(`${at}: id must be lowercase kebab-case`);
    if (seen.has(v.id)) errors.push(`${at}: duplicate vehicle id`);
    seen.add(v.id);
    if (v.status !== "published" && v.status !== "draft") errors.push(`${at}: status must be "published" or "draft"`);
    for (const field of ["brand", "model", "category", "tagline"] as const) if (!text(v.identity?.[field])) errors.push(`${at}: identity.${field} is empty`);
    if (!text(v.specs?.engine) || !text(v.specs?.transmission)) errors.push(`${at}: specs.engine and specs.transmission are required`);
    for (const field of ["horsepower", "torque", "acceleration"] as const) {
      if (!(finite(v.specs?.[field]) && v.specs[field] > 0)) errors.push(`${at}: specs.${field} must be > 0`);
    }
    const hero = v.media?.hero;
    if (!hero || !text(hero.src) || !(hero.width > 0 && hero.height > 0) || !text(hero.alt)) errors.push(`${at}: media.hero needs src, size and alt text`);
    if (hero?.groundLine !== undefined && !(hero.groundLine > 0 && hero.groundLine <= 1)) errors.push(`${at}: media.hero.groundLine must be within 0…1`);

    const m = v.model3D;
    if (!m) continue;
    if (m.src !== undefined && !/^\/models\/.+\.(glb|gltf)$/.test(m.src)) errors.push(`${at}: model3D.src must be a .glb or .gltf under /models/`);
    if (m.scale !== undefined && !(finite(m.scale) && m.scale > 0)) errors.push(`${at}: model3D.scale must be > 0`);
    if (m.rotationY !== undefined && !finite(m.rotationY)) errors.push(`${at}: model3D.rotationY must be a number`);
    if (m.camera && !(finite(m.camera.azimuth) && finite(m.camera.polar) && m.camera.polar > 0 && m.camera.polar < 180)) {
      errors.push(`${at}: model3D.camera needs a numeric azimuth and a polar angle within 0…180`);
    }
    if (m.exposure !== undefined && !(finite(m.exposure) && m.exposure > 0)) errors.push(`${at}: model3D.exposure must be > 0`);
    if (m.spotlight !== undefined && !(finite(m.spotlight) && m.spotlight >= 0)) errors.push(`${at}: model3D.spotlight must be ≥ 0`);
    checkSelector(m.wheels, `${at} wheels`, errors);
    const keys = new Set<string>();
    for (const entry of m.components ?? []) {
      const where = `${at} component "${entry.key}"`;
      if (!isComponentKey(entry.key)) errors.push(`${where}: not in the component catalogue`);
      if (keys.has(entry.key)) errors.push(`${where}: declared twice`);
      keys.add(entry.key);
      checkComponent(entry, where, errors);
    }
  }
  return errors;
}

/** The curated showroom may only reference published, registered vehicles, each once. */
export function validateShowroom(ids: readonly string[], getVehicle: (id: string) => VehicleDefinition | undefined): string[] {
  const errors: string[] = [];
  if (!ids.length) errors.push("showroom: no vehicles listed");
  ids.forEach((id, i) => {
    const v = getVehicle(id);
    if (!v) errors.push(`showroom: "${id}" is not a registered vehicle`);
    else if (v.status !== "published") errors.push(`showroom: "${id}" is not published`);
    if (ids.indexOf(id) !== i) errors.push(`showroom: "${id}" is listed twice`);
  });
  return errors;
}

export function assertValid(errors: readonly string[], what: string) {
  if (errors.length) throw new Error(`Invalid ${what}:\n- ${errors.join("\n- ")}`);
}
