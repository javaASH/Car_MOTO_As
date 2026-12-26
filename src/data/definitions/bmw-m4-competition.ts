import type { VehicleDefinition } from "@/types/vehicle";
import { placeholderRender } from "../placeholders";

/** A part and its three copies at the other corners (export naming: name, name.001 … name.003). */
const corners = (name: string) => [name, `${name}.001`, `${name}.002`, `${name}.003`];

/** Node names come from the model audit — see assets-source/models/bmw-m4-competition/NOTES.md. */
export const bmwM4Competition: VehicleDefinition = {
  id: "bmw-m4-competition",
  status: "published",
  identity: {
    brand: "BMW",
    model: "M4 Competition",
    category: "High-performance coupé",
    segment: "coupe",
    tagline: "Precision, uncompromised",
  },
  specs: {
    engine: "3.0L twin-turbocharged inline-six",
    horsepower: 530,
    torque: 650,
    acceleration: 3.9,
    transmission: "8-speed M Steptronic",
    status: "unverified",
  },
  colors: [
    { id: "black-sapphire", name: "Black Sapphire Metallic", hex: "#101215" },
    { id: "isle-of-man-green", name: "Isle of Man Green", hex: "#1E4D3B" },
    { id: "brooklyn-grey", name: "Brooklyn Grey", hex: "#8C9093" },
  ],
  media: { hero: placeholderRender("BMW M4 Competition") },
  model3D: {
    // Rolling parts only; calipers and the axle-wide hub meshes stay fixed.
    wheels: { nodes: [...corners("M4_2024_wheels_m_black"), ...corners("M4_2024_tire_pzero"), ...corners("M4_2024_brakedisc_R_carbon")] },
    components: [
      { key: "body", select: { materials: ["M4_2024_paint"] } },
      {
        key: "glass",
        description: "Windscreen, door and side glass.",
        select: { nodes: ["M4_2024_windshield", "M4_2024_doorglass_FL", "M4_2024_doorglass_FR", "M4_2024_sideglass_L", "M4_2024_sideglass_R", "M4_2024_backlight"] },
      },
      {
        key: "doors",
        description: "Driver and passenger doors.",
        select: { nodes: ["M4_2024_door_FL", "M4_2024_door_FR", "M4_2024_doorpanel_FL", "M4_2024_doorpanel_FR"] },
      },
      { key: "bonnet", description: "Front bonnet.", select: { nodes: ["M4_2024_hood"] } },
      { key: "bootLid", description: "Boot lid with integrated rear spoiler.", select: { nodes: ["M4_2024_trunk"] } },
      {
        key: "interior",
        select: { nodes: ["M4_2024_seat_FL", "M4_2024_seat_FR", "M4_2024_seats_R", "M4_2024_dash", "M4_2024_steer_comp", "M4_2024_console"] },
      },
      { key: "grille", label: "Kidney grille", description: "Front grille.", select: { nodes: ["M4_2024_grille_F_competi"] } },
      {
        key: "headlights",
        select: {
          nodes: ["M4_2024_headlight_L", "M4_2024_headlight_R", "M4_2024_headlightglass_L", "M4_2024_headlightglass_R", "M4_2024_LED_L_white", "M4_2024_LED_R_white"],
        },
      },
      {
        key: "taillights",
        description: "Rear light clusters.",
        select: {
          nodes: [
            "M4_2024_taillight_L", "M4_2024_taillight_R", "M4_2024_taillightglass_L", "M4_2024_taillightglass_R",
            "M4_2024_tailgatelight_L", "M4_2024_tailgatelight_R", "M4_2024_tailgatelightglass_L", "M4_2024_tailgatelightglass_R",
          ],
        },
      },
      { key: "mirrors", select: { nodes: ["M4_2024_mirror_L", "M4_2024_mirror_R"] } },
      { key: "exhaust", description: "Quad exhaust outlets.", select: { nodes: ["M4_2024_exhaust_double_straight"] } },
      { key: "wheels", description: "Wheel and tyre.", select: { nodes: [...corners("M4_2024_wheels_m_black"), ...corners("M4_2024_tire_pzero")] } },
      {
        key: "brakes",
        description: "Brake caliper and disc.",
        focus: { context: 1.15 },
        select: { nodes: [...corners("M4_2024_caliper_FL_yellow"), ...corners("M4_2024_brakedisc_R_carbon")] },
      },
    ],
    limitations: [
      "Option variants (tyres, discs, calipers, lights, roof) were reduced to one set during preparation.",
      "Engine sits under the closed bonnet, so it is not offered for inspection until the bonnet can open (Phase 4).",
    ],
  },
};
