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
