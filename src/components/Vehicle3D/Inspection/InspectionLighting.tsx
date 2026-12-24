"use client";
/* eslint-disable react-hooks/immutability -- the render loop writes shared runtime refs imperatively, by design (R3F useFrame). */

import { useFrame } from "@react-three/fiber";
import ComponentSpotlight from "../Lighting/ComponentSpotlight";
import { useShowroom } from "../showroomStore";
import { useRuntime } from "../Showroom/showroomContext";

/**
 * Inspection lighting state for the homepage canvas: eases the studio between its showroom and
 * inspection presets (all studio lights stay on) and hosts the dedicated component spotlight,
 * which the camera rig aims at the framed part.
 */
export default function InspectionLighting({ reducedMotion }: { reducedMotion: boolean }) {
  const runtime = useRuntime();
  const inspecting = useShowroom((s) => s.inspecting);

  useFrame((_, delta) => {
    const k = reducedMotion ? 1 : Math.min(1, delta * 2.5);
    runtime.mode.current += ((inspecting ? 1 : 0) - runtime.mode.current) * k;
    const want = (inspecting && runtime.vehicles.get(inspecting)?.config.exposure) || 1;
    runtime.exposure.current += (want - runtime.exposure.current) * k;
  });

  return <ComponentSpotlight target={runtime.spot} reducedMotion={reducedMotion} />;
}
