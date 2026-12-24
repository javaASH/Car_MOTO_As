"use client";
/* eslint-disable react-hooks/immutability -- the render loop mutates Three.js objects and shared runtime refs imperatively, by design (R3F useFrame). */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Object3D, Vector3, type SpotLight } from "three";
import { useShowroom } from "../showroomStore";
import { useRuntime } from "../Showroom/showroomContext";

const SPOT_INTENSITY = 70;

/**
 * Focused light for the selected component: a soft spotlight aimed at the part while the studio
 * dims slightly. Both ease in and out; materials are never modified, so cached models stay intact.
 */
export default function InspectionLighting({ reducedMotion }: { reducedMotion: boolean }) {
  const runtime = useRuntime();
  const spot = useRef<SpotLight>(null);
  const target = useMemo(() => new Object3D(), []);
  const inspecting = useShowroom((s) => s.inspecting);
  const focus = useShowroom((s) => s.focus);
  const level = useRef(0);

  useEffect(() => {
    const s = spot.current;
    if (!s || !inspecting || !focus) return;
    const v = runtime.vehicles.get(inspecting);
    const component = v?.prepared.components.find((c) => c.key === focus);
    if (!v || !component) return;
    v.group.updateMatrixWorld(true);
    const box = component.box.clone().applyMatrix4(v.group.matrixWorld);
    const centre = box.getCenter(new Vector3());
    const carCentre = v.prepared.box.clone().applyMatrix4(v.group.matrixWorld).getCenter(new Vector3());
    // Light from outside the car, above and in front of the part.
    const out = centre.clone().sub(carCentre).setY(0);
    if (out.lengthSq() < 0.01) out.set(0, 0, 1);
    out.normalize();
    s.position.copy(centre).addScaledVector(out, 2.4).add(new Vector3(0, 2.2, 0));
    target.position.copy(centre);
    target.updateMatrixWorld();
  }, [inspecting, focus, runtime, target]);

  useFrame((_, delta) => {
    const ease = (from: number, to: number, rate: number) => (reducedMotion ? to : from + (to - from) * Math.min(1, delta * rate));
    runtime.mode.current = ease(runtime.mode.current, inspecting ? 1 : 0, 2.5);
    const want = inspecting && focus ? 1 : 0;
    level.current = ease(level.current, want, 3);
    runtime.dim.current = level.current;
    // Intensity only: toggling visibility would change the light count and recompile every shader.
    if (spot.current) spot.current.intensity = SPOT_INTENSITY * level.current;
  });

  return (
    <>
      <primitive object={target} />
      <spotLight ref={spot} target={target} angle={0.42} penumbra={0.85} decay={2} distance={0} color="#fff6e8" intensity={0} />
    </>
  );
}
