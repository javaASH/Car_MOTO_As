"use client";

import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import type { DirectionalLight, HemisphereLight } from "three";

interface StudioLightingProps {
  /** Shadow-casting key light is skipped on low-power devices. */
  shadows: boolean;
  /** 0 = normal, 1 = fully dimmed for component inspection. Read every frame; owned by the caller. */
  dim?: RefObject<number>;
}

const BASE = { hemi: 0.35, key: 2.1, fill: 0.45, rim: 1.4, env: 1 };
const DIM_DEPTH = 0.45;

/**
 * Dark studio: a built-in light-box environment (no network HDR) for paint and glass
 * reflections, plus key, fill and rim lights that model the body without flattening it.
 * Dimming scales light intensities only — materials are never touched.
 */
export default function StudioLighting({ shadows, dim }: StudioLightingProps) {
  const hemi = useRef<HemisphereLight>(null);
  const key = useRef<DirectionalLight>(null);
  const fill = useRef<DirectionalLight>(null);
  const rim = useRef<DirectionalLight>(null);

  useFrame(({ scene }) => {
    const k = 1 - (dim?.current ?? 0) * DIM_DEPTH;
    if (hemi.current) hemi.current.intensity = BASE.hemi * k;
    if (key.current) key.current.intensity = BASE.key * k;
    if (fill.current) fill.current.intensity = BASE.fill * k;
    if (rim.current) rim.current.intensity = BASE.rim * k;
    scene.environmentIntensity = BASE.env * k;
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={["#d8dde3", "#0b0c0d", BASE.hemi]} />
      <directionalLight
        ref={key}
        position={[-4.5, 6.5, 5]}
        intensity={BASE.key}
        color="#f4f1ea"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      >
        <orthographicCamera attach="shadow-camera" args={[-4, 4, 4, -4, 0.5, 20]} />
      </directionalLight>
      <directionalLight ref={fill} position={[5, 2.2, 2]} intensity={BASE.fill} color="#b8c4d0" />
      <directionalLight ref={rim} position={[0, 3.5, -6]} intensity={BASE.rim} color="#e9e4da" />

      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#050506"]} />
        <Lightformer form="rect" intensity={2.4} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[10, 1.6, 1]} />
        <Lightformer form="rect" intensity={1.1} position={[-6, 1.6, 0]} rotation-y={Math.PI / 2} scale={[12, 0.6, 1]} />
        <Lightformer form="rect" intensity={0.7} position={[6, 1.6, 0]} rotation-y={-Math.PI / 2} scale={[12, 0.6, 1]} />
        <Lightformer form="ring" intensity={0.5} color="#c5a46d" position={[0, 2, -7]} scale={3} />
      </Environment>
    </>
  );
}
