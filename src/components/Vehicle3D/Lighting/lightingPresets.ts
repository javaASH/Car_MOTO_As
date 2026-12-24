/**
 * Lighting presets in the car's frame: +X = nose, +Z = the side facing the presentation camera,
 * Y up (the showroom presents every car nose-right). Intensities are physically based three.js
 * units. Both presets use the same lights, so switching modes only blends intensities — no lights
 * are added or removed (that would recompile shaders and flicker).
 */
export interface LightSpec {
  position: [number, number, number];
  intensity: number;
  color: string;
}

export interface LightingPreset {
  hemisphere: number;
  /** Large overhead soft key (spotlight, soft edge) — the showroom's studio softbox. */
  overhead: LightSpec;
  front: LightSpec;
  frontOpposite: LightSpec;
  sideNear: LightSpec;
  sideFar: LightSpec;
  rim: LightSpec;
  /** Reflection environment strength (paint, glass and chrome read through this). */
  environment: number;
  exposure: number;
}

export const SHOWROOM_LIGHTING: LightingPreset = {
  hemisphere: 0.25,
  overhead: { position: [0.8, 7, 1.2], intensity: 260, color: "#f6f2ea" },
  front: { position: [7, 2.2, 3], intensity: 0.9, color: "#eef0f2" },
  frontOpposite: { position: [6, 1.8, -4], intensity: 0.25, color: "#d8dde3" },
  sideNear: { position: [0.5, 2.4, 7], intensity: 0.75, color: "#e7e9ec" },
  sideFar: { position: [0, 2.4, -7], intensity: 0.35, color: "#c9ced4" },
  rim: { position: [-7, 3.4, -0.5], intensity: 1.8, color: "#ece6dc" },
  environment: 1.35,
  exposure: 1.05,
};

export const INSPECTION_LIGHTING: LightingPreset = {
  hemisphere: 0.45,
  overhead: { position: [0.8, 7, 1.2], intensity: 300, color: "#f6f2ea" },
  front: { position: [7, 2.6, 3], intensity: 1.6, color: "#f2f1ee" },
  frontOpposite: { position: [6, 2.2, -4], intensity: 1.0, color: "#e4e7ea" },
  sideNear: { position: [0.5, 2.6, 7], intensity: 1.35, color: "#eceef0" },
  sideFar: { position: [0, 2.6, -7], intensity: 1.2, color: "#e2e5e8" },
  rim: { position: [-7, 3.6, -0.5], intensity: 1.7, color: "#ece6dc" },
  environment: 1.6,
  exposure: 1.0,
};

/** How much the studio steps back while a component is focused. 0: the studio stays fully on; the dedicated component spotlight provides the emphasis. */
export const FOCUS_DIM = 0;
