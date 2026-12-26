import type { VehicleDefinition } from "@/types/vehicle";
import { placeholderRender } from "../placeholders";

/** Mesh and material names come from the model audit — see assets-source/models/porsche-911-gt3-rs/NOTES.md. */
export const porsche911Gt3Rs: VehicleDefinition = {
  id: "porsche-911-gt3-rs",
  status: "published",
  identity: {
    brand: "Porsche",
    model: "911 GT3 RS",
    category: "Track-focused sports car",
    segment: "sports-car",
    tagline: "The art of performance",
  },
  specs: {
    engine: "4.0L naturally aspirated flat-six",
    horsepower: 525,
    torque: 465,
    acceleration: 3.2,
    transmission: "7-speed PDK",
    status: "unverified",
  },
  colors: [
    { id: "black", name: "Black", hex: "#0B0C0D" },
    { id: "gt-silver", name: "GT Silver Metallic", hex: "#A7ABAF" },
    { id: "shark-blue", name: "Shark Blue", hex: "#1F5FA8" },
  ],
  media: { hero: placeholderRender("Porsche 911 GT3 RS") },
  model3D: {
    // Sketchfab export: every object is "Object_n", so parts are selected by material.
    wheels: { materials: ["EXT_Tyre.001", "SSR_Rim"] },
    components: [
      { key: "body", select: { materials: ["Wheel_Paint_Red_35"] } },
      { key: "glass", description: "Windscreen and side glass.", select: { materials: ["Wheel_Paint_Red_2"] } },
      {
        key: "interior",
        select: { materials: ["Wheel_Paint_Red_30", "Wheel_Paint_Red_31", "Wheel_Paint_Red_27", "INT_CLUSTER_WARNING_LIGHTS"] },
      },
      // Carousel: wheels before the lights on this car.
      { key: "wheels", description: "Forged wheel and tyre.", displayOrder: 85, select: { materials: ["EXT_Tyre.001", "SSR_Rim"] } },
      { key: "headlights", select: { materials: ["Wheel_Paint_Red_0", "Wheel_Paint_Red_49", "Wheel_Paint_Red_50", "Wheel_Paint_Red_51"] } },
      {
        key: "taillights",
        description: "Full-width rear light band.",
        focus: { azimuth: 160 },
        select: { materials: ["Wheel_Paint_Red_3", "Wheel_Paint_Red_59", "Wheel_Paint_Red"] },
      },
    ],
    limitations: [
      "Generic object names: components are mapped by material (verified by highlight test).",
      "Bonnet, doors and spoiler are not separate objects.",
    ],
  },
};
