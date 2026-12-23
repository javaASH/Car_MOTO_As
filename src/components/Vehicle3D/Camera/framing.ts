import { Box3, MathUtils, Matrix4, Vector3, type PerspectiveCamera } from "three";
import type { ComponentFocus } from "@/types/vehicleModel";

const deg = MathUtils.degToRad;

/** Distance at which a whole car fits the frame from the given azimuth (car length along local Z). */
export function fitDistance(box: Box3, camera: PerspectiveCamera, azimuthDeg: number) {
  const size = box.getSize(new Vector3());
  const a = deg(azimuthDeg);
  const across = Math.abs(Math.sin(a)) * size.z + Math.abs(Math.cos(a)) * size.x;
  const vHalf = Math.tan(deg(camera.fov / 2));
  const hHalf = vHalf * camera.aspect;
  return Math.max((across * 0.72) / hHalf, (size.y * 1.6) / vHalf) + size.z * 0.3;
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
export function overviewPose(localBox: Box3, carMatrix: Matrix4, camera: PerspectiveCamera, azimuth: number, polar: number): Pose {
  const world = localBox.clone().applyMatrix4(carMatrix);
  const size = localBox.getSize(new Vector3());
  const centre = world.getCenter(new Vector3());
  const target = new Vector3(centre.x, world.min.y + size.y * 0.42, centre.z);
  const position = target.clone().addScaledVector(carDirection(azimuth, 90 - polar, carMatrix), fitDistance(localBox, camera, azimuth) * 0.82);
  return { position, target };
}

/**
 * Inspection pose for one component instance. Without configured angles the camera looks at the
 * part from outside the car (from the car's centre through the part), slightly from above.
 */
export function componentPose(anchorWorld: Box3, carCentreWorld: Vector3, carMatrix: Matrix4, focus: ComponentFocus = {}): Pose {
  const target = anchorWorld.getCenter(new Vector3());
  const size = anchorWorld.getSize(new Vector3());
  let dir: Vector3;
  if (focus.azimuth !== undefined) {
    dir = carDirection(focus.azimuth, focus.elevation ?? 15, carMatrix);
  } else {
    // Outward from the car centre, biased to the side (car-local z damped): corner parts such as
    // wheels and brakes are read from the side, not along the car's length.
    const inverse = carMatrix.clone().invert();
    const local = target.clone().applyMatrix4(inverse).sub(carCentreWorld.clone().applyMatrix4(inverse)).setY(0);
    local.z *= 0.35;
    const out = local.lengthSq() < 0.0001 ? new Vector3(0, 0, 1) : local;
    out.transformDirection(carMatrix).setY(0).normalize();
    const e = deg(focus.elevation ?? 15);
    dir = out.multiplyScalar(Math.cos(e)).setY(Math.sin(e)).normalize();
  }
  const distance = focus.distance ?? Math.max(size.x, size.y, size.z) * 2.2 + 0.9;
  return { position: target.clone().addScaledVector(dir, distance), target };
}
