"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Box3, MathUtils, Object3D, Vector3, type SpotLight } from "three";

/** What to light: the framed component instance and where the inspection camera views it from. */
export interface SpotTarget {
  anchor: Box3;
  viewFrom: Vector3;
  /** Per-vehicle multiplier (bright paint needs less to stand out without clipping). */
  strength?: number;
}

/**
 * Illuminance the spotlight delivers at the part, in the same units as the studio's directional
 * lights (whose intensity is their illuminance). Calibrated in the browser by measuring the
 * part's screen luminance with the spotlight on vs off (target: about double), checked against
 * black (Porsche, BMW) and white (Mercedes) paint for clipping.
 */
const TARGET_ILLUMINANCE = 22;
const MIN_DISTANCE = 1.8;
const MAX_DISTANCE = 4.2;
const COLOR = "#fff4e4";

const scratch = { dir: new Vector3(), up: new Vector3(0, 1, 0), side: new Vector3() };

/**
 * Derives the light rig for a part. Two directions are blended:
 *  - a key from the camera's side, raised ~35° and swung ~20° (lights what the viewer sees), and
 *  - the mirror direction about the part's surface normal, so glossy paint and glass return a
 *    sheen towards the viewer (glossy surfaces barely respond to light from behind the camera).
 * Distance suits the part's size; the cone just covers the part plus a soft margin.
 */
function aim(spot: SpotTarget) {
  const centre = spot.anchor.getCenter(new Vector3());
  const size = spot.anchor.getSize(new Vector3());
  const radius = Math.max(size.x, size.y, size.z) / 2;
  const { dir, up, side } = scratch;
  const view = spot.viewFrom.clone().sub(centre).normalize();
  dir.copy(view).setY(0);
  if (dir.lengthSq() < 1e-4) dir.set(0, 0, 1);
  dir.normalize();
  side.crossVectors(up, dir).normalize();
  const swing = MathUtils.degToRad(20);
  const lift = MathUtils.degToRad(35);
  const key = dir.clone().multiplyScalar(Math.cos(swing)).addScaledVector(side, Math.sin(swing)).normalize()
    .multiplyScalar(Math.cos(lift)).setY(Math.sin(lift)).normalize();
  // Surface normal of flat parts (bonnet, glass, lids): the box's thinnest axis, facing the camera.
  const dims = [size.x, size.y, size.z];
  const thin = dims.indexOf(Math.min(...dims));
  const flat = Math.min(...dims) < Math.max(...dims) * 0.45;
  const normal = flat ? new Vector3().setComponent(thin, 1) : view.clone();
  if (normal.dot(view) < 0) normal.negate();
  const mirror = normal.clone().multiplyScalar(2 * normal.dot(view)).sub(view).normalize();
  const direction = key.lerp(mirror, flat ? 0.55 : 0.25).normalize();
  if (direction.y < 0.26) direction.setY(0.26).normalize();
  const distance = MathUtils.clamp(radius * 3 + 1.4, MIN_DISTANCE, MAX_DISTANCE);
  const position = centre.clone().addScaledVector(direction, distance);
  // Cone: covers the part (+40 %) and never narrower than ~12° or wider than ~40° half-angle.
  const angle = MathUtils.clamp(Math.atan((radius * 1.4) / distance), MathUtils.degToRad(12), MathUtils.degToRad(40));
  return { centre, position, angle, intensity: TARGET_ILLUMINANCE * (spot.strength ?? 1) * distance * distance };
}

interface ComponentSpotlightProps {
  /** Current target, written by the camera controller (null = no component selected). */
  target: RefObject<SpotTarget | null>;
  reducedMotion: boolean;
}

/**
 * Dedicated component spotlight, independent of the studio lights (which stay on unchanged).
 * One light only: re-selecting redirects it smoothly; deselecting fades it out. Intensity is
 * animated rather than toggling visibility, so the light count never changes (no recompiles).
 */
export default function ComponentSpotlight({ target, reducedMotion }: ComponentSpotlightProps) {
  const light = useRef<SpotLight>(null);
  const aimAt = useMemo(() => new Object3D(), []);
  const state = useRef({ level: 0, intensity: 0, angle: 0.4, ready: false, key: null as SpotTarget | null, rig: null as ReturnType<typeof aim> | null });

  useFrame((_, delta) => {
    const l = light.current;
    if (!l) return;
    const s = state.current;
    const t = target.current;
    if (t !== s.key) {
      s.key = t;
      s.rig = t ? aim(t) : s.rig;
    }
    const k = (rate: number) => (reducedMotion ? 1 : Math.min(1, delta * rate));
    if (s.rig) {
      // First activation jumps into place (it is dark); later changes glide to the new part.
      const glide = s.ready ? k(3.2) : 1;
      l.position.lerp(s.rig.position, glide);
      aimAt.position.lerp(s.rig.centre, glide);
      aimAt.updateMatrixWorld();
      s.angle += (s.rig.angle - s.angle) * glide;
      s.intensity += (s.rig.intensity - s.intensity) * glide;
      s.ready = true;
    }
    s.level += ((t ? 1 : 0) - s.level) * k(2.6);
    if (!t && s.level < 0.002) {
      s.level = 0;
      s.ready = false;
    }
    l.angle = s.angle;
    l.intensity = s.intensity * s.level;
  });

  return (
    <>
      <primitive object={aimAt} />
      <spotLight ref={light} target={aimAt} color={COLOR} intensity={0} angle={0.4} penumbra={0.55} decay={2} distance={0} />
    </>
  );
}
