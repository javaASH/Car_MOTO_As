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
  category: string;
  tagline: string;
  year?: number;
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

export interface VehicleMedia {
  hero: VehicleImage;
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
