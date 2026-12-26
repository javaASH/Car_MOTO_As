import type { VehicleSegment } from "@/data/segments";
import type { VehicleModel3D } from "./vehicleModel";

export type DataStatus = "verified" | "unverified" | "placeholder";

export interface VehicleImage {

  src: string;
  width: number;
  height: number;
  alt: string;
  isPlaceholder: boolean;
  /** Fraction of the image height (0–1) where the tyres meet the floor; aligns the car to the platform. */
  groundLine?: number;
  /** Separate wheel layer that spins with scroll. Positions are fractions of the image size. */
  wheels?: VehicleWheels;
}

export interface VehicleWheels {
  src: string;
  /** Wheel diameter as a fraction of the image width. */
  diameter: number;
  /** Wheel centres as [x, y] fractions of the image width/height. */
  centers: readonly (readonly [number, number])[];
}

export interface VehicleColor {
  id: string;
  name: string;
  hex: string;
}

export type PublicationStatus = "published" | "draft";

export interface VehicleIdentity {
  brand: string;
  model: string;
  /** Free editorial text shown on cards and pages ("Track-focused sports car"). */
  category: string;
  /** Controlled class used for collection filtering (`src/data/segments.ts`). */
  segment?: VehicleSegment;
  tagline: string;
  year?: number;
  /** Optional editorial paragraph for the vehicle page. Never generated. */
  description?: string;
}

export interface VehicleSpecs {
  engine: string;
  /** Metric horsepower (PS). */
  horsepower: number;
  /** Nm. */
  torque: number;
  /** 0–100 km/h in seconds. */
  acceleration: number;
  transmission: string;
  status: DataStatus;
}

/**
 * Photography for a vehicle. Paths are files in `public/` (checked at build). Gallery images are
 * shown in the order listed; each needs real dimensions (no layout shift) and meaningful alt text.
 */
export interface VehicleMedia {
  hero: VehicleImage;
  /** Collection card image (defaults to the hero). */
  thumbnail?: VehicleImage;
  gallery?: {
    exterior?: readonly VehicleImage[];
    interior?: readonly VehicleImage[];
    detail?: readonly VehicleImage[];
  };
}

/** Derived from a definition (see `capabilitiesOf`), never declared by hand. */
export interface VehicleCapabilities {
  model3D: boolean;
  inspection: boolean;
}

/** One vehicle, as registered in `src/data/registry.ts` (one file per vehicle in `src/data/definitions`). */
export interface VehicleDefinition {
  /** Lowercase kebab-case; also the asset folder name and the future URL slug. */
  id: string;
  status: PublicationStatus;
  identity: VehicleIdentity;
  specs: VehicleSpecs;
  colors: readonly VehicleColor[];
  media: VehicleMedia;
  model3D?: VehicleModel3D;
  /** Hand-picked related vehicles (ids); otherwise related vehicles are derived (brand, then class). */
  related?: readonly string[];
}

/** Flat vehicle shape used by the existing homepage components (produced by `toLegacyVehicle`). */
export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  category: string;
  tagline: string;
  heroImage: VehicleImage;
  model3DPath?: string;
  engine: string;
  horsepower: number;
  torque: number;
  acceleration: number;
  transmission: string;
  availableColors: VehicleColor[];
  specStatus: DataStatus;
}
