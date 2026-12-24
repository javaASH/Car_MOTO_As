import type { VehicleModelConfig } from "@/types/vehicleModel";

/**
 * Per-vehicle 3D configuration, keyed by vehicle id. Mesh and material names come from the
 * audit of each model — see assets-source/models/<id>/NOTES.md. Descriptions are neutral:
 * no component specifications are claimed.
 */
/** A part and its three copies at the other corners (export naming: name, name.001 … name.003). */
const corners = (name: string) => [name, `${name}.001`, `${name}.002`, `${name}.003`];

export const vehicleModels: Readonly<Record<string, VehicleModelConfig>> = {
  "porsche-911-gt3-rs": {
    rotationY: 0,
    scale: 1,
    // Sketchfab export: every object is "Object_n", so parts are selected by material.
    wheels: { materials: ["EXT_Tyre.001", "SSR_Rim"] },
    components: {
      paint: { label: "Bodywork", description: "Exterior body panels.", materials: ["Wheel_Paint_Red_35"], focus: { azimuth: 40, elevation: 18, frame: "whole" } },
      windows: { label: "Glass", description: "Windscreen and side glass.", materials: ["Wheel_Paint_Red_2"], focus: { azimuth: 30, elevation: 22, frame: "whole" } },
      interior: {
        label: "Interior",
        description: "Cockpit and driver's environment.",
        materials: ["Wheel_Paint_Red_30", "Wheel_Paint_Red_31", "Wheel_Paint_Red_27", "INT_CLUSTER_WARNING_LIGHTS"],
        focus: { azimuth: 70, elevation: 30, frame: "whole", context: 1.2 },
      },
      wheels: { label: "Wheels", description: "Forged wheel and tyre.", materials: ["EXT_Tyre.001", "SSR_Rim"], focus: { context: 1.15 } },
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
    // Rolling parts only; calipers and the axle-wide hub meshes stay fixed.
    wheels: { nodes: [...corners("M4_2024_wheels_m_black"), ...corners("M4_2024_tire_pzero"), ...corners("M4_2024_brakedisc_R_carbon")] },
    components: {
      paint: { label: "Bodywork", description: "Exterior body panels.", materials: ["M4_2024_paint"], focus: { azimuth: 40, elevation: 18, frame: "whole" } },
      windows: {
        label: "Glass",
        description: "Windscreen, door and side glass.",
        nodes: ["M4_2024_windshield", "M4_2024_doorglass_FL", "M4_2024_doorglass_FR", "M4_2024_sideglass_L", "M4_2024_sideglass_R", "M4_2024_backlight"],
        focus: { azimuth: 30, elevation: 22, frame: "whole" },
      },
      doors: {
        label: "Doors",
        description: "Driver and passenger doors.",
        nodes: ["M4_2024_door_FL", "M4_2024_door_FR", "M4_2024_doorpanel_FL", "M4_2024_doorpanel_FR"],
        focus: { elevation: 12 },
      },
      bonnet: { label: "Bonnet", description: "Front bonnet.", nodes: ["M4_2024_hood"], focus: { azimuth: 20, elevation: 35 } },
      spoiler: { label: "Boot lid", description: "Boot lid with integrated rear spoiler.", nodes: ["M4_2024_trunk"], focus: { azimuth: 160, elevation: 30 } },
      interior: {
        label: "Interior",
        description: "Cockpit and driver's environment.",
        nodes: ["M4_2024_seat_FL", "M4_2024_seat_FR", "M4_2024_seats_R", "M4_2024_dash", "M4_2024_steer_comp", "M4_2024_console"],
        focus: { azimuth: 70, elevation: 30, frame: "whole", context: 1.2 },
      },
      grille: { label: "Kidney grille", description: "Front grille.", nodes: ["M4_2024_grille_F_competi"], focus: { azimuth: 18, elevation: 12, context: 1.35 } },
      headlights: {
        label: "Headlights",
        description: "Front lighting assembly.",
        nodes: ["M4_2024_headlight_L", "M4_2024_headlight_R", "M4_2024_headlightglass_L", "M4_2024_headlightglass_R", "M4_2024_LED_L_white", "M4_2024_LED_R_white"],
        focus: { azimuth: 25, elevation: 12 },
      },
      rearLights: {
        label: "Rear lights",
        description: "Rear light clusters.",
        nodes: ["M4_2024_taillight_L", "M4_2024_taillight_R", "M4_2024_taillightglass_L", "M4_2024_taillightglass_R", "M4_2024_tailgatelight_L", "M4_2024_tailgatelight_R", "M4_2024_tailgatelightglass_L", "M4_2024_tailgatelightglass_R"],
        focus: { azimuth: 150, elevation: 12 },
      },
      mirrors: { label: "Mirrors", description: "Exterior mirror.", nodes: ["M4_2024_mirror_L", "M4_2024_mirror_R"] },
      exhaust: { label: "Exhaust", description: "Quad exhaust outlets.", nodes: ["M4_2024_exhaust_double_straight"], focus: { azimuth: 170, elevation: 10, context: 1.25 } },
      wheels: {
        label: "Wheels",
        description: "Wheel and tyre.",
        nodes: [...corners("M4_2024_wheels_m_black"), ...corners("M4_2024_tire_pzero")],
        focus: { context: 1.15 },
      },
      brakes: {
        label: "Brakes",
        description: "Brake caliper and disc.",
        nodes: [...corners("M4_2024_caliper_FL_yellow"), ...corners("M4_2024_brakedisc_R_carbon")],
        focus: { context: 1.15 },
      },
    },
    camera: { azimuth: 38, polar: 76 },
    limitations: [
      "Option variants (tyres, discs, calipers, lights, roof) were reduced to one set during preparation.",
      "Engine sits under the closed bonnet, so it is not offered for inspection until the bonnet can open (Phase 4).",
    ],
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
      paint: { label: "Bodywork", description: "Exterior body panels.", nodes: ["M_CarPaint_Max"], focus: { azimuth: 40, elevation: 18, frame: "whole" } },
      windows: { label: "Glass", description: "Windscreen.", nodes: ["M_Glass_WindowFront_Max.002"], focus: { azimuth: 30, elevation: 22, frame: "whole" } },
      interior: {
        label: "Interior",
        description: "Cockpit and driver's environment.",
        nodes: ["M_Interior_Max.002", "M_InteriorTiled_Common_Max.001"],
        focus: { azimuth: 70, elevation: 30, frame: "whole", context: 1.2 },
      },
      engine: { label: "Engine", description: "Engine bay components.", nodes: ["M_Engine_Max", "M_Engine_Max.003"] },
      grille: {
        label: "Grilles & vents",
        description: "Front grille and air intakes.",
        nodes: ["M_GrilleA_Max", "M_GrilleA_Max.004", "M_GrilleA_Max.008", "M_GrilleB_Max", "M_GrilleB_Max.005", "M_GrilleC_Max"],
        focus: { azimuth: 18, elevation: 12, context: 1.35 },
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
        focus: { context: 1.15 },
        nodes: ["M_Rim_Main_Max", "M_Rim_Main_Max.001", "M_Rim_Main_Max.002", "M_Rim_Main_Max.005", "M_Tire_Max_Kumho_Ecsta_V710_Small", "M_Tire_Max_Kumho_Ecsta_V710_Small.001", "M_Tire_Max_Kumho_Ecsta_V710_Small.002", "M_Tire_Max_Kumho_Ecsta_V710_Small.003"],
      },
      brakes: {
        label: "Brakes",
        description: "Brake caliper.",
        nodes: ["etk_caliper_F_ttsport", "etk_caliper_F_ttsport.001", "etk_caliper_R_ttsport", "etk_caliper_R_ttsport.001"],
      },
    },
    // White paint: a gentler beam still doubles the light on the part without clipping.
    spotlight: 0.68,
    exposure: 0.72,
    camera: { azimuth: 38, polar: 76 },
    limitations: [
      "Bonnet, doors and rear wing are part of the body mesh.",
      "Front and rear lights share one mesh (M_LBucket_Max.001), so they are one component.",
    ],
  },
};

export const getVehicleModel = (vehicleId: string): VehicleModelConfig | undefined => vehicleModels[vehicleId];
