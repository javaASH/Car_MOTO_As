"use client";
/* eslint-disable react-hooks/immutability -- writes the shared spotlight target ref for the render loop, by design (R3F). */

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CameraControls, CameraControlsImpl } from "@react-three/drei";
import { Box3, MathUtils, Matrix4, PerspectiveCamera, Vector3 } from "three";
import type { ComponentFocus } from "@/types/vehicleModel";
import { componentPose, pickInstance } from "./framing";
import type { SpotTarget } from "../Lighting/ComponentSpotlight";

const { ACTION } = CameraControlsImpl;

export type ViewMode = "showroom" | "inspect";

interface CameraRigProps {
  /** Vehicle bounds in world space; null until the model is ready. */
  box: Box3 | null;
  mode: ViewMode;
  /** Changing this value returns the camera to the current mode's preset. */
  resetToken: number;
  /** Instances of a component to frame (the one nearest the camera is used), or null for the whole car. */
  focus: { anchors: Box3[]; config?: ComponentFocus; spotlight?: number } | null;
  azimuth: number;
  polar: number;
  reducedMotion: boolean;
  /** Receives the framed part for the dedicated component spotlight (null when none). */
  spot?: { current: SpotTarget | null };
}

const deg = MathUtils.degToRad;
/** Share of the overlay viewport height used by its header and component carousel. */
const OVERLAY_UI = 0.3;

/** Distance at which the whole car fits the frame at the given viewing angle. */
function fitDistance(box: Box3, camera: PerspectiveCamera, azimuth: number) {
  const size = box.getSize(new Vector3());
  // Footprint as seen from this azimuth (car length runs along Z).
  const across = Math.abs(Math.sin(azimuth)) * size.z + Math.abs(Math.cos(azimuth)) * size.x;
  const vHalf = Math.tan(deg(camera.fov / 2));
  const hHalf = vHalf * camera.aspect;
  // Generous margins: the header and controls overlay the top and bottom of the frame.
  return Math.max((across * 0.72) / hHalf, (size.y * 1.6) / vHalf) + size.z * 0.3;
}

/**
 * Controlled orbit camera: rotation and dolly only (no panning), limited so the car can never
 * leave the frame or be viewed from under the floor. Showroom mode turns slowly; inspect mode
 * enables zoom and component framing.
 */
export default function CameraRig({ box, mode, resetToken, focus, azimuth, polar, reducedMotion, spot }: CameraRigProps) {
  const controls = useRef<CameraControlsImpl>(null);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const aspect = useThree((s) => s.size.width / s.size.height);
  const interacting = useRef(false);
  const placed = useRef(false);

  const fit = box ? fitDistance(box, camera, deg(azimuth)) : 10;

  // Preset view for the current mode; animated unless this is the first placement or motion is reduced.
  useEffect(() => {
    const c = controls.current;
    if (!c || !box || focus) return;
    const centre = box.getCenter(new Vector3());
    const size = box.getSize(new Vector3());
    const target = new Vector3(centre.x, box.min.y + size.y * 0.42, centre.z);
    const distance = mode === "inspect" ? fit * 0.82 : fit;
    const theta = deg(azimuth);
    const phi = deg(polar);
    const position = new Vector3(
      target.x + distance * Math.sin(phi) * Math.sin(theta),
      target.y + distance * Math.cos(phi),
      target.z + distance * Math.sin(phi) * Math.cos(theta),
    );
    const animate = placed.current && !reducedMotion;
    void c.setLookAt(position.x, position.y, position.z, target.x, target.y, target.z, animate);
    placed.current = true;
  }, [box, mode, resetToken, focus, fit, azimuth, polar, reducedMotion, aspect]);

  // Frame a single component instance (the one nearest the camera), same framing as the homepage.
  useEffect(() => {
    const c = controls.current;
    if (!c || !box || !focus?.anchors.length) {
      if (spot) spot.current = null;
      return;
    }
    const centre = box.getCenter(new Vector3());
    const instance = pickInstance(focus.anchors, centre, new Matrix4(), camera.position, focus.config);
    const p = componentPose(instance, centre, new Matrix4(), { fov: camera.fov, aspect: camera.aspect, uiFraction: OVERLAY_UI }, focus.config);
    if (spot) spot.current = { anchor: instance, viewFrom: p.position.clone(), strength: (focus.spotlight ?? 1) * (focus.config?.spotlight ?? 1) };
    void c.setLookAt(p.position.x, p.position.y, p.position.z, p.target.x, p.target.y, p.target.z, !reducedMotion);
  }, [focus, box, reducedMotion, camera, spot]);

  // Slow turntable in showroom mode while the user is not interacting.
  useFrame((_, delta) => {
    const c = controls.current;
    if (!c || mode !== "showroom" || reducedMotion || interacting.current || !box) return;
    c.azimuthAngle += delta * 0.06;
  });

  const inspect = mode === "inspect";

  return (
    <CameraControls
      ref={controls}
      makeDefault
      smoothTime={reducedMotion ? 0 : 0.55}
      draggingSmoothTime={reducedMotion ? 0 : 0.12}
      minDistance={box ? fit * 0.35 : 1}
      maxDistance={box ? fit * 1.25 : 50}
      minPolarAngle={deg(20)}
      maxPolarAngle={deg(86)}
      dollyToCursor={false}
      mouseButtons={{ left: ACTION.ROTATE, middle: inspect ? ACTION.DOLLY : ACTION.NONE, right: ACTION.NONE, wheel: inspect ? ACTION.DOLLY : ACTION.NONE }}
      touches={{ one: ACTION.TOUCH_ROTATE, two: inspect ? ACTION.TOUCH_DOLLY : ACTION.NONE, three: ACTION.NONE }}
      onControlStart={() => { interacting.current = true; }}
      onControlEnd={() => { interacting.current = false; }}
    />
  );
}
