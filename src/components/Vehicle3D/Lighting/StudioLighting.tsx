"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Object3D, type DirectionalLight, type HemisphereLight, type SpotLight } from "three";
import { FOCUS_DIM, INSPECTION_LIGHTING, SHOWROOM_LIGHTING, type LightingPreset } from "./lightingPresets";

interface StudioLightingProps {
  /** 0 = showroom preset, 1 = inspection preset; read every frame (owned by the caller). */
  mode: RefObject<number>;
  /** 0–1 while a component has focused light. */
  dim?: RefObject<number>;
  /** Per-vehicle exposure multiplier (1 = preset exposure). */
  exposure?: RefObject<number>;
  /** Rotates the rig into the scene's car frame (presets assume nose +X). */
  rotationY?: number;
  shadows?: boolean;
}

type DirKey = "front" | "frontOpposite" | "sideNear" | "sideFar" | "rim";
const DIRECTIONAL: DirKey[] = ["front", "frontOpposite", "sideNear", "sideFar", "rim"];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const at = (p: LightingPreset, key: DirKey | "overhead") => p[key];

/**
 * One studio rig for every mode: overhead softbox key, front key + opposite fill, side strips and
 * a rear rim, plus a baked light-box environment for reflections (no network HDR). Modes differ
 * only in intensities, blended per frame — materials are never touched.
 */
export default function StudioLighting({ mode, dim, exposure, rotationY = 0, shadows = false }: StudioLightingProps) {
  const hemi = useRef<HemisphereLight>(null);
  const overhead = useRef<SpotLight>(null);
  const dirs = useRef<Partial<Record<DirKey, DirectionalLight | null>>>({});
  const target = useMemo(() => {
    const o = new Object3D();
    o.position.set(0, 0.5, 0);
    return o;
  }, []);

  useFrame(({ scene, gl }) => {
    const t = mode.current ?? 0;
    const k = 1 - (dim?.current ?? 0) * FOCUS_DIM;
    const S = SHOWROOM_LIGHTING;
    const I = INSPECTION_LIGHTING;
    if (hemi.current) hemi.current.intensity = mix(S.hemisphere, I.hemisphere, t) * k;
    if (overhead.current) overhead.current.intensity = mix(S.overhead.intensity, I.overhead.intensity, t) * k;
    for (const key of DIRECTIONAL) {
      const light = dirs.current[key];
      if (light) light.intensity = mix(at(S, key).intensity, at(I, key).intensity, t) * k;
    }
    scene.environmentIntensity = mix(S.environment, I.environment, t) * k;
    gl.toneMappingExposure = mix(S.exposure, I.exposure, t) * (exposure?.current ?? 1);
  });

  const S = SHOWROOM_LIGHTING;
  return (
    <>
      <hemisphereLight ref={hemi} args={["#dfe3e8", "#0b0c0d", S.hemisphere]} />
      <group rotation-y={rotationY}>
        <primitive object={target} />
        {/* Overhead studio softbox: wide, fully feathered cone so it reads as a light pool, not a spot. */}
        <spotLight
          ref={overhead}
          position={S.overhead.position}
          target={target}
          color={S.overhead.color}
          intensity={S.overhead.intensity}
          angle={0.62}
          penumbra={1}
          decay={2}
          distance={0}
          castShadow={shadows}
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        {DIRECTIONAL.map((key) => (
          <directionalLight
            key={key}
            ref={(l) => {
              dirs.current[key] = l;
            }}
            position={S[key].position}
            color={S[key].color}
            intensity={S[key].intensity}
          />
        ))}

        {/* Reflection environment: the softboxes the paint and glass reflect. */}
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#040405"]} />
          <Lightformer form="rect" intensity={3} position={[0.6, 6, 0]} rotation-x={Math.PI / 2} scale={[9, 3.2, 1]} />
          <Lightformer form="rect" intensity={1.4} position={[0, 2, 7]} target={[0, 1, 0]} scale={[12, 1.1, 1]} />
          <Lightformer form="rect" intensity={0.9} position={[0, 2, -7]} target={[0, 1, 0]} scale={[12, 1.1, 1]} />
          <Lightformer form="rect" intensity={1.2} position={[7, 1.8, 0]} target={[0, 1, 0]} scale={[6, 1.4, 1]} />
          <Lightformer form="rect" intensity={1.1} position={[-7, 2.6, 0]} target={[0, 1, 0]} scale={[6, 1, 1]} />
          <Lightformer form="ring" intensity={0.35} color="#c5a46d" position={[-5, 3, -6]} target={[0, 1, 0]} scale={2.5} />
        </Environment>
      </group>
    </>
  );
}
