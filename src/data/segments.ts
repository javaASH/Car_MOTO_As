/**
 * Controlled vehicle classes for collection filtering. `identity.category` stays free editorial
 * text ("Track-focused sports car"); `identity.segment` is the filterable key. New classes are one
 * entry here — vehicles reference them by key (validated).
 */
export const VEHICLE_SEGMENTS = {
  "sports-car": "Sports car",
  coupe: "Coupé",
  supercar: "Supercar",
} as const;

export type VehicleSegment = keyof typeof VEHICLE_SEGMENTS;

export const isVehicleSegment = (key: string): key is VehicleSegment => Object.hasOwn(VEHICLE_SEGMENTS, key);
