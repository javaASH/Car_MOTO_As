import type { VehicleImage } from "@/types/vehicle";

/** Temporary side-profile render shared by vehicles whose final hero asset is still pending. */
export const placeholderRender = (label: string): VehicleImage => ({
  src: "/vehicles/placeholder-coupe.svg",
  width: 1600,
  height: 600,
  alt: `Placeholder silhouette of a dark sports coupé standing in for the ${label}, shown in side profile`,
  isPlaceholder: true,
  groundLine: 532 / 600,
  wheels: {
    src: "/vehicles/placeholder-wheel.svg",
    diameter: 184 / 1600,
    centers: [
      [430 / 1600, 440 / 600],
      [1215 / 1600, 440 / 600],
    ],
  },
});
