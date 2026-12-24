/** Logical vehicle components. Keys are categories, not mesh names — each model maps them to its own meshes. */
export type VehicleComponentKey =
  | "paint"
  | "wheels"
  | "brakes"
  | "bonnet"
  | "headlights"
  | "grille"
  | "doors"
  | "mirrors"
  | "windows"
  | "spoiler"
  | "rearLights"
  | "exhaust"
  | "interior"
  | "engine";

/**
 * Selects meshes in a loaded model. `nodes` match object names (and everything below them);
 * `materials` match material names. Names are the real names found in the model audit.
 */
export interface MeshSelector {
  nodes?: readonly string[];
  materials?: readonly string[];
}

/** Inspection camera for a component, in the car's own frame (degrees; azimuth 0 = nose, 90 = left side). */
export interface ComponentFocus {
  azimuth?: number;
  elevation?: number;
  /** Scales the surrounding context in the close-up (1 = default; >1 shows more of the car). */
  context?: number;
  /** "whole" frames every instance together (cabin, glass); default frames the instance nearest the camera. */
  frame?: "nearest" | "whole";
}

export interface VehicleComponent extends MeshSelector {
  label: string;
  /** Neutral description. No invented specifications. */
  description?: string;
  focus?: ComponentFocus;
}

/** Scene configuration for a vehicle's 3D model; the asset URL is `Vehicle.model3DPath`. */
export interface VehicleModelConfig {
  /** Yaw in degrees applied after loading so the nose faces +Z. */
  rotationY: number;
  /** Uniform scale to real-world metres. */
  scale: number;
  /** Meshes that roll with the car; grouped into individual wheels by position at load time. */
  wheels: MeshSelector;
  components: Partial<Record<VehicleComponentKey, VehicleComponent>>;
  /** Initial presentation angle (degrees). Azimuth 0 = front view, positive = towards the left side. */
  camera: { azimuth: number; polar: number };
  /** Known model limitations, kept with the config so they are not mistaken for bugs. */
  limitations?: readonly string[];
}
