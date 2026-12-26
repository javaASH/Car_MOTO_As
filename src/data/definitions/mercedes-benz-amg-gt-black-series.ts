import type { VehicleDefinition } from "@/types/vehicle";
import { placeholderRender } from "../placeholders";

const RIMS = ["M_Rim_Main_Max", "M_Rim_Main_Max.001", "M_Rim_Main_Max.002", "M_Rim_Main_Max.005"];
const TYRES = [
  "M_Tire_Max_Kumho_Ecsta_V710_Small", "M_Tire_Max_Kumho_Ecsta_V710_Small.001",
  "M_Tire_Max_Kumho_Ecsta_V710_Small.002", "M_Tire_Max_Kumho_Ecsta_V710_Small.003",
];

/** Node names come from the model audit — see assets-source/models/mercedes-benz-amg-gt-black-series/NOTES.md. */
export const mercedesAmgGtBlackSeries: VehicleDefinition = {
  id: "mercedes-benz-amg-gt-black-series",
  status: "published",
  identity: {
    brand: "Mercedes-Benz",
    model: "AMG GT Black Series",
    category: "Track-focused supercar",
    segment: "supercar",
    tagline: "Power in its purest form",
  },
  specs: {
    engine: "4.0L twin-turbocharged flat-plane V8",
    horsepower: 730,
    torque: 800,
    acceleration: 3.2,
    transmission: "7-speed AMG Speedshift DCT",
    status: "unverified",
  },
  colors: [
    { id: "obsidian-black", name: "Obsidian Black", hex: "#0A0B0D" },
    { id: "high-tech-silver", name: "High-Tech Silver", hex: "#B3B6B9" },
    { id: "jupiter-red", name: "Jupiter Red", hex: "#8E1B1B" },
  ],
  media: { hero: placeholderRender("Mercedes-Benz AMG GT Black Series") },
  model3D: {
    // White paint: a gentler beam still doubles the light on the part without clipping.
    spotlight: 0.68,
    exposure: 0.72,
    wheels: {
      nodes: [
        ...RIMS,
        ...TYRES,
        "M_RimBadge_Max", "M_RimBadge_Max.001", "M_RimBadge_Max.002", "M_RimBadge_Max.003",
        "etk_brakedisc_F_carbon", "etk_brakedisc_F_carbon.001", "etk_brakedisc_R_carbon", "etk_brakedisc_R_carbon.001",
      ],
    },
    components: [
      { key: "body", select: { nodes: ["M_CarPaint_Max"] } },
      { key: "glass", description: "Windscreen.", select: { nodes: ["M_Glass_WindowFront_Max.002"] } },
      { key: "interior", select: { nodes: ["M_Interior_Max.002", "M_InteriorTiled_Common_Max.001"] } },
      { key: "engine", description: "Engine bay components.", select: { nodes: ["M_Engine_Max", "M_Engine_Max.003"] } },
      {
        key: "grille",
        label: "Grilles & vents",
        description: "Front grille and air intakes.",
        select: { nodes: ["M_GrilleA_Max", "M_GrilleA_Max.004", "M_GrilleA_Max.008", "M_GrilleB_Max", "M_GrilleB_Max.005", "M_GrilleC_Max"] },
      },
      { key: "mirrors", select: { nodes: ["M_GlassOpaque_Mirror_Max", "M_GlassOpaque_Mirror_Max.004"] } },
      // Front and rear lights share one mesh in this model.
      { key: "lights", description: "Front and rear lighting (one mesh in this model).", select: { nodes: ["M_LBucket_Max.001", "M_LGlass_InnerClear_Max.001"] } },
      { key: "wheels", description: "Wheel, tyre and brake disc.", select: { nodes: [...RIMS, ...TYRES] } },
      {
        key: "brakes",
        description: "Brake caliper.",
        select: { nodes: ["etk_caliper_F_ttsport", "etk_caliper_F_ttsport.001", "etk_caliper_R_ttsport", "etk_caliper_R_ttsport.001"] },
      },
    ],
    limitations: [
      "Bonnet, doors and rear wing are part of the body mesh.",
      "Front and rear lights share one mesh (M_LBucket_Max.001), so they are one component.",
    ],
  },
};
