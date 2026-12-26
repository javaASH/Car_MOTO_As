import type { VehicleDefinition, VehicleImage } from "@/types/vehicle";
import { capabilitiesOf, getPublished, getVehicle } from "./registry";
import { VEHICLE_SEGMENTS, type VehicleSegment } from "./segments";

/**
 * Collection view-model helpers. Everything is derived from the registry (`getPublished`); the
 * collection never keeps its own vehicle list. Summaries are small, serialisable and carry no 3D
 * data, so client components can filter them without receiving mesh mappings.
 */

export interface VehicleSummary {
  id: string;
  href: string;
  brand: string;
  model: string;
  category: string;
  segment?: VehicleSegment;
  segmentLabel?: string;
  year?: number;
  image: VehicleImage | null;
  /** Short factual line from the specs (e.g. "525 PS · 0–100 km/h 3.2 s"). */
  highlight: string;
  inspectable: boolean;
}

export const vehicleHref = (id: string) => `/collection/${id}`;

/** Card/hero image: the thumbnail, else the hero, else the first gallery photo, else none. */
export function primaryImage(v: VehicleDefinition, purpose: "card" | "hero" = "card"): VehicleImage | null {
  const { hero, thumbnail, gallery } = v.media;
  const firstGallery = gallery?.exterior?.[0] ?? gallery?.detail?.[0] ?? gallery?.interior?.[0] ?? null;
  return (purpose === "card" ? (thumbnail ?? hero) : hero) ?? firstGallery;
}

export function toVehicleSummary(v: VehicleDefinition): VehicleSummary {
  const { brand, model, category, segment, year } = v.identity;
  return {
    id: v.id,
    href: vehicleHref(v.id),
    brand,
    model,
    category,
    segment,
    segmentLabel: segment ? VEHICLE_SEGMENTS[segment] : undefined,
    year,
    image: primaryImage(v),
    highlight: `${v.specs.horsepower} PS · 0–100 km/h ${v.specs.acceleration} s`,
    inspectable: capabilitiesOf(v).inspection,
  };
}

/** A published vehicle for its public page; drafts and unknown ids are not public. */
export function getPublicVehicle(id: string): VehicleDefinition | undefined {
  const v = getVehicle(id);
  return v?.status === "published" ? v : undefined;
}

export interface GalleryGroup {
  key: "exterior" | "interior" | "detail";
  label: string;
  images: readonly VehicleImage[];
}

/** Non-empty gallery categories in display order. */
export function galleryGroups(v: VehicleDefinition): GalleryGroup[] {
  const g = v.media.gallery ?? {};
  const groups: GalleryGroup[] = [
    { key: "exterior", label: "Exterior", images: g.exterior ?? [] },
    { key: "interior", label: "Interior", images: g.interior ?? [] },
    { key: "detail", label: "Details", images: g.detail ?? [] },
  ];
  return groups.filter((group) => group.images.length > 0);
}

/**
 * Related published vehicles: the hand-picked `related` ids first, then the same brand, then the
 * same class, then the rest of the collection — never the vehicle itself.
 */
export function relatedVehicles(v: VehicleDefinition, limit = 3): VehicleDefinition[] {
  const others = getPublished().filter((o) => o.id !== v.id);
  const picked = (v.related ?? []).flatMap((id) => others.filter((o) => o.id === id));
  const score = (o: VehicleDefinition) =>
    (o.identity.brand === v.identity.brand ? 2 : 0) + (v.identity.segment && o.identity.segment === v.identity.segment ? 1 : 0);
  const rest = others.filter((o) => !picked.includes(o)).sort((a, b) => score(b) - score(a));
  return [...picked, ...rest].slice(0, limit);
}

export interface SpecItem {
  label: string;
  value: string;
  wide?: boolean;
}

/** Specification rows for whatever fields the definition provides. */
export function specItems(v: VehicleDefinition): SpecItem[] {
  const s = v.specs;
  const items: (SpecItem | null)[] = [
    Number.isFinite(s.horsepower) ? { label: "Power", value: `${s.horsepower} PS` } : null,
    Number.isFinite(s.torque) ? { label: "Torque", value: `${s.torque} Nm` } : null,
    Number.isFinite(s.acceleration) ? { label: "0–100 km/h", value: `${s.acceleration} s` } : null,
    s.engine ? { label: "Engine", value: s.engine, wide: true } : null,
    s.transmission ? { label: "Transmission", value: s.transmission, wide: true } : null,
  ];
  return items.filter((i): i is SpecItem => i !== null);
}

/** Factual one-line description for metadata, built only from registry fields. */
export function metaDescription(v: VehicleDefinition): string {
  const { brand, model, category, description } = v.identity;
  if (description) return description;
  const figures = `${v.specs.engine}, ${v.specs.horsepower} PS, 0–100 km/h in ${v.specs.acceleration} s`;
  const note = v.specs.status === "verified" ? "" : " (indicative figures)";
  return `${brand} ${model} — ${category}. ${figures}${note}.`;
}
