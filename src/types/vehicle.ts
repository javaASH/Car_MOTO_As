export type DataStatus = "verified" | "unverified" | "placeholder";

export interface VehicleImage {

  src: string;
  width: number;
  height: number;
  alt: string;
  isPlaceholder: boolean;
  /** Fraction of the image height (0–1) where the tyres meet the floor; aligns the car to the platform. */
  groundLine?: number;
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
