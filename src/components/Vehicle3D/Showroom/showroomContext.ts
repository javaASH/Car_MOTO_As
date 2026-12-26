import { createContext, use } from "react";
import type { Group } from "three";
import type { VehicleModelConfig } from "@/types/vehicleModel";
import type { PreparedVehicle } from "../Models/prepareVehicle";
import type { SpotTarget } from "../Lighting/ComponentSpotlight";

/** Screen ↔ world mapping derived from the 2D stage each frame (written by the rig, read by vehicles). */
export interface StageLayout {
  valid: boolean;
  /** Canvas-relative pixel where a vehicle's ground centre sits at rest. */
  gx: number;
  gy: number;
  /** Pixels per metre along the travel line. */
  ppm: number;
  canvasLeft: number;
}

export interface RegisteredVehicle {
  group: Group;
  prepared: PreparedVehicle;
  config: VehicleModelConfig;
}

/**
 * Mutable per-canvas state shared inside the R3F tree. Written in useFrame, never stored in React
 * state, so per-frame updates cause no re-renders.
 */
export interface ShowroomRuntime {
  layout: StageLayout;
  vehicles: Map<string, RegisteredVehicle>;
  /** 0–1 studio dimming while a component is in focus (owned by InspectionLighting). */
  dim: { current: number };
  /** 0 = showroom lighting, 1 = inspection lighting, eased (owned by InspectionLighting). */
  mode: { current: number };
  /** Component the dedicated spotlight lights (written by the camera rig alongside its focus pose). */
  spot: { current: SpotTarget | null };
  /** Exposure multiplier of the inspected vehicle (from its config), applied with the inspection preset. */
  exposure: { current: number };
  /** Extra horizontal offset in px for the first vehicle's arrival (owned by a GSAP tween). */
  /** `played`: the arrival runs once per canvas — not again when the first vehicle remounts. */
  intro: { px: number; played: boolean };
}

export const createRuntime = (): ShowroomRuntime => ({
  layout: { valid: false, gx: 0, gy: 0, ppm: 1, canvasLeft: 0 },
  vehicles: new Map(),
  dim: { current: 0 },
  mode: { current: 0 },
  spot: { current: null },
  exposure: { current: 1 },
  intro: { px: 0, played: false },
});

export const RuntimeContext = createContext<ShowroomRuntime | null>(null);

export function useRuntime() {
  const runtime = use(RuntimeContext);
  if (!runtime) throw new Error("useRuntime must be used inside the showroom canvas");
  return runtime;
}

/** Fraction of the 2D render's width occupied by the car silhouette (placeholder: 146–1474 of 1600 px). */
export const SILHOUETTE = 0.83;
/** Reference apparent car length in metres that the silhouette width maps to. */
export const REFERENCE_LENGTH = 4.6;
/** Showroom yaw: nose towards screen-right, turned 10° towards the viewer for a subtle front three-quarter. */
export const SHOWROOM_YAW = (80 * Math.PI) / 180;
