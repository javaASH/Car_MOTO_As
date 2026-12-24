import type { COMPONENT_CATALOGUE } from "@/data/componentCatalogue";

/** A component category from the shared catalogue (`src/data/componentCatalogue.ts`). */
export type ComponentKey = keyof typeof COMPONENT_CATALOGUE;
/** Former name of `ComponentKey`, kept for existing consumers. */
export type VehicleComponentKey = ComponentKey;

export type ComponentGroup = "exterior" | "interior" | "lighting" | "chassis" | "mechanical";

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
  /** Resolved component-spotlight multiplier (set from `ComponentEntry.spotlight`). */
  spotlight?: number;
}

/** Catalogue defaults for one component category. */
export interface ComponentDefinition {
  label: string;
  group: ComponentGroup;
  /** Mesh ownership when several selectors match the same mesh (higher wins). */
  priority: number;
  /** Carousel position (ascending). */
  displayOrder: number;
  /** Neutral default description. No invented specifications. */
  description?: string;
  focus: Omit<ComponentFocus, "spotlight">;
}

/** A component a vehicle supports: the catalogue key, its meshes, and any overrides of the defaults. */
export interface ComponentEntry {
  key: ComponentKey;
  select: MeshSelector;
  label?: string;
  description?: string;
  /** Merged over the catalogue focus (per field). */
  focus?: Omit<ComponentFocus, "spotlight">;
  /** Component-spotlight multiplier (multiplies the vehicle's); >1 for dark chrome or black trim. */
  spotlight?: number;
  priority?: number;
  displayOrder?: number;
  /** Claims its meshes (so broader parts cannot) but is never offered or selectable. */
  hidden?: boolean;
}

/** A component entry with the catalogue defaults applied. */
export interface ResolvedComponent {
  key: ComponentKey;
  group: ComponentGroup;
  label: string;
  description?: string;
  select: MeshSelector;
  focus: ComponentFocus;
  priority: number;
  displayOrder: number;
  hidden: boolean;
}

/** 3D configuration as written in a vehicle definition. Omitted fields take the shared defaults. */
export interface VehicleModel3D {
  /** Defaults to `/models/<id>/model.glb`. */
  src?: string;
  /** Yaw in degrees applied after loading so the nose faces +Z (default 0). */
  rotationY?: number;
  /** Uniform scale to real-world metres (default 1). */
  scale?: number;
  /** Initial inspection angle (degrees). Azimuth 0 = front view, positive = towards the left side. */
  camera?: { azimuth: number; polar: number };
  /** Inspection exposure multiplier (default 1); lower for white paint so highlights keep detail. */
  exposure?: number;
  /** Component-spotlight strength multiplier (default 1); lower for bright paint to avoid clipping. */
  spotlight?: number;
  /** Meshes that roll with the car; grouped into individual wheels by position at load time. */
  wheels: MeshSelector;
  /** Only the components this model actually supports. */
  components: readonly ComponentEntry[];
  /** Known model limitations, kept with the config so they are not mistaken for bugs. */
  limitations?: readonly string[];
}

/** Runtime 3D configuration (defaults resolved) — what the renderer and inspection consume. */
export interface VehicleModelConfig {
  src: string;
  rotationY: number;
  scale: number;
  camera: { azimuth: number; polar: number };
  exposure?: number;
  spotlight?: number;
  wheels: MeshSelector;
  /** In declaration order (mesh-priority ties go to the later entry); the carousel sorts by displayOrder. */
  components: readonly ResolvedComponent[];
  limitations: readonly string[];
}
