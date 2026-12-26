import type { VehicleDefinition, VehicleImage } from "@/types/vehicle";
import type { ComponentEntry, MeshSelector } from "@/types/vehicleModel";
import { isComponentKey } from "./componentCatalogue";
import { isVehicleSegment } from "./segments";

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

/** Every image needs a public path, real dimensions and alt text; one file is not listed twice per vehicle. */
function checkMedia(v: VehicleDefinition, at: string, errors: string[]) {
  const { hero, thumbnail, gallery } = v.media ?? {};
  const images: [string, VehicleImage | undefined][] = [
    ["media.hero", hero],
    ["media.thumbnail", thumbnail],
    ...(["exterior", "interior", "detail"] as const).flatMap((k) => (gallery?.[k] ?? []).map((img, i): [string, VehicleImage] => [`media.gallery.${k}[${i}]`, img])),
  ];
  const gallerySrcs = new Set<string>();
  for (const [where, img] of images) {
    if (!img) continue;
    if (!text(img.src) || !img.src.startsWith("/")) errors.push(`${at}: ${where}.src must be a path in public/ (starting with "/")`);
    if (!(finite(img.width) && img.width > 0 && finite(img.height) && img.height > 0)) errors.push(`${at}: ${where} needs its pixel width and height`);
    if (!text(img.alt)) errors.push(`${at}: ${where} needs alt text`);
    if (where.startsWith("media.gallery")) {
      if (gallerySrcs.has(img.src)) errors.push(`${at}: ${where} repeats ${img.src}`);
      gallerySrcs.add(img.src);
    }
  }
}

export function validateVehicles(vehicles: readonly VehicleDefinition[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  const ids = new Set(vehicles.map((v) => v.id));
  for (const v of vehicles) {
    for (const r of v.related ?? []) {
      if (r === v.id) errors.push(`vehicle "${v.id}": related lists itself`);
      else if (!ids.has(r)) errors.push(`vehicle "${v.id}": related "${r}" is not a registered vehicle`);
    }
  }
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
    if (!hero) errors.push(`${at}: media.hero is required`);
    if (hero?.groundLine !== undefined && !(hero.groundLine > 0 && hero.groundLine <= 1)) errors.push(`${at}: media.hero.groundLine must be within 0…1`);
    checkMedia(v, at, errors);
    if (v.identity?.segment !== undefined && !isVehicleSegment(v.identity.segment)) errors.push(`${at}: identity.segment "${v.identity.segment}" is not in the segment catalogue`);
    if (v.identity?.year !== undefined && !(Number.isInteger(v.identity.year) && v.identity.year > 1885)) errors.push(`${at}: identity.year must be a model year`);
    if (v.identity?.description !== undefined && !text(v.identity.description)) errors.push(`${at}: identity.description is empty`);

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
