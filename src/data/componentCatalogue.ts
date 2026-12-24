import type { ComponentDefinition } from "@/types/vehicleModel";

/**
 * Every component category a vehicle may offer for inspection, with shared defaults. Vehicles
 * declare only the categories they support (and map them to their own meshes); anything not
 * declared is simply absent. A new category is one entry here — the renderer, carousel and
 * camera iterate over whatever a vehicle declares, so they never need to change.
 *
 * - `priority`: which component owns a mesh that several selectors match (higher wins; on a
 *   tie the later entry in the vehicle's list wins). Broad parts (body, glass) are low so that
 *   specific parts (doors, lights, wheels) stay clickable.
 * - `displayOrder`: carousel position (ascending). Independent of priority.
 * - `focus`: inspection camera defaults (car frame, degrees; azimuth 0 = nose, 90 = left side).
 */
export const COMPONENT_CATALOGUE = {
  body: {
    label: "Bodywork",
    group: "exterior",
    priority: 0,
    displayOrder: 10,
    description: "Exterior body panels.",
    focus: { azimuth: 40, elevation: 18, frame: "whole" },
  },
  glass: { label: "Glass", group: "exterior", priority: 10, displayOrder: 20, focus: { azimuth: 30, elevation: 22, frame: "whole" } },
  doors: { label: "Doors", group: "exterior", priority: 30, displayOrder: 30, focus: { elevation: 12 } },
  bonnet: { label: "Bonnet", group: "exterior", priority: 30, displayOrder: 40, focus: { azimuth: 20, elevation: 35 } },
  bootLid: { label: "Boot lid", group: "exterior", priority: 30, displayOrder: 50, focus: { azimuth: 160, elevation: 30 } },
  spoiler: { label: "Rear wing", group: "exterior", priority: 30, displayOrder: 55, focus: { azimuth: 160, elevation: 30 } },
  interior: {
    label: "Interior",
    group: "interior",
    priority: 20,
    displayOrder: 60,
    description: "Cockpit and driver's environment.",
    focus: { azimuth: 70, elevation: 30, frame: "whole", context: 1.2 },
  },
  dashboard: { label: "Dashboard", group: "interior", priority: 25, displayOrder: 62, focus: { azimuth: 70, elevation: 30 } },
  seats: { label: "Seats", group: "interior", priority: 25, displayOrder: 64, focus: { azimuth: 70, elevation: 30 } },
  steeringWheel: { label: "Steering wheel", group: "interior", priority: 25, displayOrder: 66, focus: { azimuth: 70, elevation: 30 } },
  engine: { label: "Engine", group: "mechanical", priority: 30, displayOrder: 70, focus: {} },
  grille: { label: "Grille", group: "exterior", priority: 40, displayOrder: 80, focus: { azimuth: 18, elevation: 12, context: 1.35 } },
  headlights: {
    label: "Headlights",
    group: "lighting",
    priority: 40,
    displayOrder: 90,
    description: "Front lighting assembly.",
    focus: { azimuth: 25, elevation: 12 },
  },
  taillights: { label: "Rear lights", group: "lighting", priority: 40, displayOrder: 100, focus: { azimuth: 150, elevation: 12 } },
  mirrors: { label: "Mirrors", group: "exterior", priority: 40, displayOrder: 110, description: "Exterior mirror.", focus: {} },
  /** Front and rear lighting in one, for models where they share a mesh. */
  lights: { label: "Lights", group: "lighting", priority: 40, displayOrder: 120, focus: { azimuth: 25, elevation: 12 } },
  exhaust: { label: "Exhaust", group: "mechanical", priority: 40, displayOrder: 130, focus: { azimuth: 170, elevation: 10, context: 1.25 } },
  wheels: { label: "Wheels", group: "chassis", priority: 50, displayOrder: 140, focus: { context: 1.15 } },
  brakes: { label: "Brakes", group: "chassis", priority: 50, displayOrder: 150, focus: {} },
} as const satisfies Record<string, ComponentDefinition>;

export const isComponentKey = (key: string): key is keyof typeof COMPONENT_CATALOGUE => Object.hasOwn(COMPONENT_CATALOGUE, key);
