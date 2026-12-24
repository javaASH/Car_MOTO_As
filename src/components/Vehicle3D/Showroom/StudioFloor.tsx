"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, CanvasTexture, SRGBColorSpace, type Mesh, type MeshBasicMaterial, type MeshLambertMaterial } from "three";
import { useShowroom } from "../showroomStore";
import { useRuntime } from "./showroomContext";

/**
 * Soft radial gradient, white centre → black edge, fully opaque: grey levels work both as an
 * alphaMap (which reads the green channel) and as an additive light pool.
 */
function radialTexture(stops: [number, number][]) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, level] of stops) {
    const v = Math.round(level * 255);
    g.addColorStop(at, `rgb(${v},${v},${v})`);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/**
 * Showroom: the overhead softbox's pool of light on the platform. Fixed under the light (cars
 * drive through it), additive and faint, fading out during inspection.
 * Inspection: a seamless studio floor that fades into the dark background — no visible edge.
 */
export default function StudioFloor({ reducedMotion }: { reducedMotion: boolean }) {
  const runtime = useRuntime();
  const pool = useRef<Mesh>(null);
  const floor = useRef<Mesh>(null);
  const inspecting = useShowroom((s) => s.inspecting);
  const poolMap = useMemo(() => radialTexture([[0, 1], [0.45, 0.45], [1, 0]]), []);
  const floorMap = useMemo(() => radialTexture([[0, 1], [0.3, 0.85], [0.7, 0.18], [1, 0]]), []);

  useEffect(() => () => {
    poolMap.dispose();
    floorMap.dispose();
  }, [poolMap, floorMap]);

  useFrame((_, delta) => {
    const t = runtime.mode.current;
    if (pool.current) {
      (pool.current.material as MeshBasicMaterial).opacity = 0.16 * (1 - t);
      pool.current.visible = t < 0.99;
    }
    const f = floor.current;
    if (!f) return;
    const mat = f.material as MeshLambertMaterial;
    const want = inspecting ? 1 : 0;
    mat.opacity = reducedMotion ? want : mat.opacity + (want - mat.opacity) * Math.min(1, delta * 3);
    f.visible = mat.opacity > 0.01;
    const v = inspecting && runtime.vehicles.get(inspecting);
    if (v) f.position.x = v.group.position.x;
  });

  return (
    <>
      <mesh ref={pool} rotation-x={-Math.PI / 2} position-y={0.001} renderOrder={-1}>
        <planeGeometry args={[9, 4.2]} />
        <meshBasicMaterial map={poolMap} color="#f3eee4" transparent opacity={0.11} depthWrite={false} blending={AdditiveBlending} />
      </mesh>
      <mesh ref={floor} rotation-x={-Math.PI / 2} position-y={-0.002} visible={false}>
        <planeGeometry args={[30, 30]} />
        {/* Lambert: diffuse only — a near-black floor otherwise shows mostly specular sheen. */}
        <meshLambertMaterial color="#1c1e21" alphaMap={floorMap} transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  );
}
