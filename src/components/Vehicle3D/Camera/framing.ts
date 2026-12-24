import { Box3, MathUtils, Matrix4, Vector3 } from "three";
import type { ComponentFocus } from "@/types/vehicleModel";

const deg = MathUtils.degToRad;

/** The lens a pose is computed for (may differ from the camera's current, still-easing lens). */
export interface Lens {
  fov: number;
  aspect: number;
  /** Fraction of the viewport height covered by interface (top bar + carousel). */
  uiFraction?: number;
}

/** Half-angles of the usable frame. */
function halfAngles(lens: Lens) {
  const vHalf = Math.tan(deg(lens.fov / 2)) * (1 - (lens.uiFraction ?? 0));
  return { vHalf, hHalf: Math.tan(deg(lens.fov / 2)) * lens.aspect };
}

/** Distance at which a whole car fits the frame from the given azimuth (car length along local Z). */
export function fitDistance(box: Box3, lens: Lens, azimuthDeg: number) {
  const size = box.getSize(new Vector3());
  const a = deg(azimuthDeg);
  const across = Math.abs(Math.sin(a)) * size.z + Math.abs(Math.cos(a)) * size.x;
  const { vHalf, hHalf } = halfAngles(lens);
  return Math.max((across * 0.62) / hHalf, (size.y * 1.15) / vHalf) + size.z * 0.18;
}

/** Direction in the car's frame (azimuth 0 = nose, 90 = left side) turned into world space. */
export function carDirection(azimuthDeg: number, elevationDeg: number, carMatrix: Matrix4) {
  const a = deg(azimuthDeg);
  const e = deg(elevationDeg);
  return new Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).transformDirection(carMatrix);
}

export interface Pose {
  position: Vector3;
  target: Vector3;
}

/** Overview of the whole car (local-space box) from the configured presentation angle. */
export function overviewPose(localBox: Box3, carMatrix: Matrix4, lens: Lens, azimuth: number, polar: number): Pose {
  const world = localBox.clone().applyMatrix4(carMatrix);
  const centre = world.getCenter(new Vector3());
  const height = world.max.y - world.min.y;
  const target = new Vector3(centre.x, world.min.y + height * 0.42, centre.z);
  const scale = new Vector3().setFromMatrixScale(carMatrix).x;
  const distance = fitDistance(localBox, lens, azimuth) * scale;
  return { position: target.clone().addScaledVector(carDirection(azimuth, 90 - polar, carMatrix), distance), target };
}

/** Closest and farthest a component close-up may get, in metres. */
const FOCUS_MIN = 1.6;
const FOCUS_MAX = 7.5;

/**
 * Inspection pose for one component instance. The distance comes from the part's bounds plus
 * surrounding context (so a wheel shows its arch, a light its adjacent bodywork) and the usable
 * frame of the lens; `focus` can set the angle and scale the context. Without a configured angle
 * the camera looks at the part from outside the car, biased to the side, slightly from above.
 */
export function componentPose(anchorWorld: Box3, carCentreWorld: Vector3, carMatrix: Matrix4, lens: Lens, focus: ComponentFocus = {}): Pose {
  const target = anchorWorld.getCenter(new Vector3());
  const size = anchorWorld.getSize(new Vector3());
  let dir: Vector3;
  if (focus.azimuth !== undefined) {
    dir = carDirection(focus.azimuth, focus.elevation ?? 15, carMatrix);
  } else {
    const inverse = carMatrix.clone().invert();
    const local = target.clone().applyMatrix4(inverse).sub(carCentreWorld.clone().applyMatrix4(inverse)).setY(0);
    local.z *= 0.35;
    const out = local.lengthSq() < 0.0001 ? new Vector3(0, 0, 1) : local;
    out.transformDirection(carMatrix).setY(0).normalize();
    const e = deg(focus.elevation ?? 15);
    dir = out.multiplyScalar(Math.cos(e)).setY(Math.sin(e)).normalize();
  }
  // Frame the part with context around it: at least ~1.1 m of the car, more for large parts.
  const extent = Math.max(Math.max(size.x, size.y, size.z) * 1.6, 1.1) * (focus.context ?? 1);
  const { vHalf, hHalf } = halfAngles(lens);
  const distance = MathUtils.clamp(extent / 2 / Math.min(vHalf, hHalf) + Math.min(size.x, size.z) / 2, FOCUS_MIN, FOCUS_MAX);
  return { position: target.clone().addScaledVector(dir, distance), target };
}

/**
 * Which instance of a multi-part component to frame: with a configured azimuth, the instance on
 * that side of the car (e.g. the front grille, not a rear vent); otherwise the one nearest the
 * camera, so the view changes as little as possible.
 */
export function pickInstance(anchors: Box3[], carCentreWorld: Vector3, carMatrix: Matrix4, cameraPosition: Vector3, focus: ComponentFocus = {}) {
  if (focus.azimuth !== undefined) {
    const side = carDirection(focus.azimuth, 0, carMatrix);
    const score = (b: Box3) => b.getCenter(new Vector3()).sub(carCentreWorld).dot(side);
    return anchors.reduce((a, b) => (score(b) > score(a) ? b : a));
  }
  return anchors.reduce((a, b) => (b.distanceToPoint(cameraPosition) < a.distanceToPoint(cameraPosition) ? b : a));
}
