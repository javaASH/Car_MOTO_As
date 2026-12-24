"use client";
/* eslint-disable react-hooks/immutability -- the render loop mutates Three.js objects and shared runtime refs imperatively, by design (R3F useFrame). */

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CameraControls, CameraControlsImpl } from "@react-three/drei";
import { MathUtils, Vector3, type PerspectiveCamera } from "three";
import { showroom, useShowroom } from "../showroomStore";
import { componentPose, overviewPose, pickInstance, type Pose } from "../Camera/framing";
import { REFERENCE_LENGTH, SILHOUETTE, useRuntime } from "./showroomContext";

const { ACTION } = CameraControlsImpl;
const FOV = 20;
/** Inspection lens: wider and more natural for close-ups; eased in from the showroom lens. */
const INSPECT_FOV = 30;
/** Share of the viewport height taken by the inspection top bar and component carousel. */
const UI_FRACTION = 0.2;
const ELEVATION = MathUtils.degToRad(7);
const LOOK_Y = 0.7;

const lensFor = (camera: PerspectiveCamera) => ({ fov: INSPECT_FOV, aspect: camera.aspect, uiFraction: UI_FRACTION });

interface ShowroomRigProps {
  /** The first vehicle's 2D proxy defines the rest position, ground line and on-screen size. */
  reference: { figure: HTMLElement; ground: number };
  reducedMotion: boolean;
}

/**
 * Sole owner of the camera. In the scroll presentation the camera is fixed and a lens shift
 * (view offset) puts the car's ground point exactly on the 2D stage's ground line; in inspection
 * CameraControls orbits and flies to components. GSAP never touches the camera.
 */
export default function ShowroomRig({ reference, reducedMotion }: ShowroomRigProps) {
  const runtime = useRuntime();
  const controls = useRef<CameraControlsImpl>(null);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const inspecting = useShowroom((s) => s.inspecting);
  const focus = useShowroom((s) => s.focus);
  const resetToken = useShowroom((s) => s.resetToken);

  const phase = useRef<"showroom" | "inspect" | "returning">("showroom");
  const pose = useRef<Pose>({ position: new Vector3(0, 2, 15), target: new Vector3(0, LOOK_Y, 0) });
  const lens = useRef({ x: 0, y: 0, tx: 0, ty: 0, key: "" });

  useEffect(() => {
    camera.fov = FOV;
    camera.updateProjectionMatrix();
  }, [camera]);

  // Stage measurement → camera pose and lens shift. Cheap reads; recomputed only when inputs change.
  useFrame(({ size }, delta) => {
    const { figure, ground } = reference;
    const sceneEl = figure.offsetParent as HTMLElement | null;
    if (!sceneEl || !figure.offsetWidth) return;
    const canvas = gl.domElement.getBoundingClientRect();
    const stage = sceneEl.getBoundingClientRect();
    const gx = stage.left + figure.offsetLeft + figure.offsetWidth / 2 - canvas.left;
    const gy = stage.top + figure.offsetTop + figure.offsetHeight * ground - canvas.top;
    const lengthPx = figure.offsetWidth * SILHOUETTE;
    const { width: W, height: H } = size;
    const key = `${W}x${H}:${gx.toFixed(1)}:${gy.toFixed(1)}:${lengthPx.toFixed(1)}`;

    if (key !== lens.current.key) {
      lens.current.key = key;
      const ppm = lengthPx / REFERENCE_LENGTH;
      const tanHalf = Math.tan(MathUtils.degToRad(FOV / 2));
      const depth = H / 2 / (ppm * tanHalf);
      const D = depth - LOOK_Y * Math.sin(ELEVATION);
      pose.current = {
        target: new Vector3(0, LOOK_Y, 0),
        position: new Vector3(0, LOOK_Y + D * Math.sin(ELEVATION), D * Math.cos(ELEVATION)),
      };
      // Where the world origin lands without a lens shift, then shift it onto the ground line.
      const yCam = -LOOK_Y * Math.cos(ELEVATION);
      const py0 = H / 2 - (yCam / (depth * tanHalf)) * (H / 2);
      lens.current.tx = W / 2 - gx;
      lens.current.ty = py0 - gy;
      runtime.layout.gx = gx;
      runtime.layout.gy = gy;
      runtime.layout.ppm = ppm;
      runtime.layout.canvasLeft = canvas.left;
      runtime.layout.valid = true;
      if (phase.current === "showroom") {
        const p = pose.current;
        void controls.current?.setLookAt(p.position.x, p.position.y, p.position.z, p.target.x, p.target.y, p.target.z, false);
      }
    }
    runtime.layout.canvasLeft = canvas.left;

    // Inspection: centred lens (orbiting needs it), nudged up so the subject sits in the area
    // between the top bar and the carousel; wider field of view. Both ease back on exit.
    const l = lens.current;
    const inspect = phase.current === "inspect";
    const tx = inspect ? 0 : l.tx;
    const ty = inspect ? (H * UI_FRACTION) / 4 : l.ty;
    const k = reducedMotion ? 1 : Math.min(1, delta * 3.5);
    l.x += (tx - l.x) * k;
    l.y += (ty - l.y) * k;
    if (Math.abs(tx - l.x) < 0.05) l.x = tx;
    if (Math.abs(ty - l.y) < 0.05) l.y = ty;
    const fov = inspect ? INSPECT_FOV : FOV;
    camera.fov += (fov - camera.fov) * k;
    if (Math.abs(fov - camera.fov) < 0.01) camera.fov = fov;
    camera.setViewOffset(W, H, l.x, l.y, W, H);
  });

  // Leaving inspection: fly back to the presentation pose, then hand scrolling back.
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    if (!inspecting) runtime.spot.current = null;
    if (inspecting) {
      phase.current = "inspect";
      return;
    }
    if (phase.current !== "inspect") return;
    phase.current = "returning";
    const p = pose.current;
    let done = false;
    const finish = () => {
      if (done || showroom.get().inspecting) return;
      done = true;
      phase.current = "showroom";
      showroom.released();
    };
    void c.setLookAt(p.position.x, p.position.y, p.position.z, p.target.x, p.target.y, p.target.z, !reducedMotion).then(finish);
    // Never leave scrolling locked if the transition is interrupted.
    const timeout = window.setTimeout(finish, 2500);
    return () => window.clearTimeout(timeout);
  }, [inspecting, reducedMotion, runtime]);

  // Inspection poses: the car overview, or a component. Deferred one frame so the vehicle's
  // transform reflects the latest state (e.g. an arrival completed on entry).
  useEffect(() => {
    const c = controls.current;
    if (!c || !inspecting) return;
    const raf = requestAnimationFrame(() => {
      const v = runtime.vehicles.get(inspecting);
      if (!v) return;
      v.group.updateMatrixWorld(true);
      const m = v.group.matrixWorld;
      const component = focus && v.prepared.components.find((x) => x.key === focus);
      let p: Pose;
      if (component) {
        const anchors = component.focus?.frame === "whole" ? [component.box.clone().applyMatrix4(m)] : component.anchors.map((a) => a.clone().applyMatrix4(m));
        const carCentre = v.prepared.box.clone().applyMatrix4(m).getCenter(new Vector3());
        const instance = pickInstance(anchors, carCentre, m, camera.position, component.focus);
        p = componentPose(instance, carCentre, m, lensFor(camera), component.focus);
        runtime.spot.current = { anchor: instance, viewFrom: p.position.clone(), strength: (v.config.spotlight ?? 1) * (component.focus?.spotlight ?? 1) };
      } else {
        runtime.spot.current = null;
        p = overviewPose(v.prepared.box, m, lensFor(camera), v.config.camera.azimuth, v.config.camera.polar);
      }
      void c.setLookAt(p.position.x, p.position.y, p.position.z, p.target.x, p.target.y, p.target.z, !reducedMotion);
    });
    return () => cancelAnimationFrame(raf);
    // resetToken re-runs this effect for "back to vehicle".
  }, [focus, resetToken, inspecting, camera, runtime, reducedMotion]);

  const active = !!inspecting;
  const carBox = inspecting ? runtime.vehicles.get(inspecting)?.prepared.box : undefined;
  const span = carBox ? carBox.getSize(new Vector3()).length() : 5;

  return (
    <CameraControls
      ref={controls}
      makeDefault
      enabled={active}
      smoothTime={reducedMotion ? 0 : 0.7}
      draggingSmoothTime={reducedMotion ? 0 : 0.12}
      minDistance={1.1}
      maxDistance={span * 2.6}
      minPolarAngle={MathUtils.degToRad(15)}
      maxPolarAngle={MathUtils.degToRad(86)}
      dollyToCursor={false}
      mouseButtons={{ left: ACTION.ROTATE, middle: ACTION.DOLLY, right: ACTION.NONE, wheel: ACTION.DOLLY }}
      touches={{ one: ACTION.TOUCH_ROTATE, two: ACTION.TOUCH_DOLLY, three: ACTION.NONE }}
    />
  );
}

