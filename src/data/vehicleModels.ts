import type { VehicleModelConfig } from "@/types/vehicleModel";

/**
 * Per-vehicle 3D configuration, keyed by vehicle id. Mesh and material names come from the
 * audit of each model — see assets-source/models/<id>/NOTES.md. Descriptions are neutral:
 * no component specifications are claimed.
 */
export const vehicleModels: Readonly<Record<string, VehicleModelConfig>> = {
  "porsche-911-gt3-rs": {
    rotationY: 0,
    scale: 1,
    // Sketchfab export: every object is "Object_n", so parts are selected by material.
    wheels: { materials: ["EXT_Tyre.001", "SSR_Rim"] },
    components: {
      paint: { label: "Bodywork", description: "Exterior body panels.", materials: ["Wheel_Paint_Red_35"] },
      windows: { label: "Glass", description: "Windscreen and side glass.", materials: ["Wheel_Paint_Red_2"] },
      interior: {
        label: "Interior",
        description: "Cockpit and driver's environment.",
        materials: ["Wheel_Paint_Red_30", "Wheel_Paint_Red_31", "Wheel_Paint_Red_27", "INT_CLUSTER_WARNING_LIGHTS"],
        focus: { azimuth: 80, elevation: 20, distance: 3.4 },
      },
      wheels: { label: "Wheels", description: "Forged wheel and tyre.", materials: ["EXT_Tyre.001", "SSR_Rim"], focus: { distance: 3.2 } },
      headlights: {
        label: "Headlights",
        description: "Front lighting assembly.",
        materials: ["Wheel_Paint_Red_0", "Wheel_Paint_Red_49", "Wheel_Paint_Red_50", "Wheel_Paint_Red_51"],
        focus: { azimuth: 25, elevation: 12 },
      },
      rearLights: {
        label: "Rear lights",
        description: "Full-width rear light band.",
        materials: ["Wheel_Paint_Red_3", "Wheel_Paint_Red_59", "Wheel_Paint_Red"],
        focus: { azimuth: 160, elevation: 12 },
      },
    },
    camera: { azimuth: 38, polar: 76 },
    limitations: [
      "Generic object names: components are mapped by material (verified by highlight test).",
      "Bonnet, doors and spoiler are not separate objects.",
    ],
  },
  "bmw-m4-competition": {
    rotationY: 0,
    scale: 1,
    wheels: { nodes: ["3DWheel Front L", "3DWheel Front R", "3DWheel Rear L", "3DWheel Rear R"] },
    components: {},
    camera: { azimuth: 38, polar: 76 },
  },
  "mercedes-benz-amg-gt-black-series": {
    rotationY: 0,
    scale: 1,
    wheels: {
      nodes: [
        "M_Rim_Main_Max", "M_Rim_Main_Max.001", "M_Rim_Main_Max.002", "M_Rim_Main_Max.005",
        "M_Tire_Max_Kumho_Ecsta_V710_Small", "M_Tire_Max_Kumho_Ecsta_V710_Small.001",
        "M_Tire_Max_Kumho_Ecsta_V710_Small.002", "M_Tire_Max_Kumho_Ecsta_V710_Small.003",
        "M_RimBadge_Max", "M_RimBadge_Max.001", "M_RimBadge_Max.002", "M_RimBadge_Max.003",
        "etk_brakedisc_F_carbon", "etk_brakedisc_F_carbon.001", "etk_brakedisc_R_carbon", "etk_brakedisc_R_carbon.001",
      ],
    },
    components: {
      paint: { label: "Bodywork", description: "Exterior body panels.", nodes: ["M_CarPaint_Max"] },
      windows: { label: "Glass", description: "Windscreen.", nodes: ["M_Glass_WindowFront_Max.002"] },
      interior: {
        label: "Interior",
        description: "Cockpit and driver's environment.",
        nodes: ["M_Interior_Max.002", "M_InteriorTiled_Common_Max.001"],
        focus: { azimuth: 80, elevation: 20, distance: 3.4 },
      },
      engine: { label: "Engine", description: "Engine bay components.", nodes: ["M_Engine_Max", "M_Engine_Max.003"] },
      grille: {
        label: "Grilles & vents",
        description: "Front grille and air intakes.",
        nodes: ["M_GrilleA_Max", "M_GrilleA_Max.004", "M_GrilleA_Max.008", "M_GrilleB_Max", "M_GrilleB_Max.005", "M_GrilleC_Max"],
        focus: { azimuth: 15, elevation: 10 },
      },
      mirrors: { label: "Mirrors", description: "Exterior mirror.", nodes: ["M_GlassOpaque_Mirror_Max", "M_GlassOpaque_Mirror_Max.004"] },
      headlights: {
        label: "Lights",
        description: "Front and rear lighting (one mesh in this model).",
        nodes: ["M_LBucket_Max.001", "M_LGlass_InnerClear_Max.001"],
        focus: { azimuth: 25, elevation: 12 },
      },
      wheels: {
        label: "Wheels",
        description: "Wheel, tyre and brake disc.",
        focus: { distance: 3.2 },
        nodes: ["M_Rim_Main_Max", "M_Rim_Main_Max.001", "M_Rim_Main_Max.002", "M_Rim_Main_Max.005", "M_Tire_Max_Kumho_Ecsta_V710_Small", "M_Tire_Max_Kumho_Ecsta_V710_Small.001", "M_Tire_Max_Kumho_Ecsta_V710_Small.002", "M_Tire_Max_Kumho_Ecsta_V710_Small.003"],
      },
      brakes: {
        label: "Brakes",
        description: "Brake caliper.",
        nodes: ["etk_caliper_F_ttsport", "etk_caliper_F_ttsport.001", "etk_caliper_R_ttsport", "etk_caliper_R_ttsport.001"],
      },
    },
    camera: { azimuth: 38, polar: 76 },
    limitations: [
      "Bonnet, doors and rear wing are part of the body mesh.",
      "Front and rear lights share one mesh (M_LBucket_Max.001), so they are one component.",
    ],
  },
};

export const getVehicleModel = (vehicleId: string): VehicleModelConfig | undefined => vehicleModels[vehicleId];
