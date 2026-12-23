"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ACESFilmicToneMapping, type Mesh, type MeshStandardMaterial } from "three";
import { getVehicleModel } from "@/data/vehicleModels";
import StudioLighting from "../Lighting/StudioLighting";
import InspectionLighting from "../Inspection/InspectionLighting";
import { showroom, useShowroom } from "../showroomStore";
import ShowroomRig from "./ShowroomRig";
import ShowroomVehicle, { type VehicleProxy } from "./ShowroomVehicle";
import { RuntimeContext, createRuntime, useRuntime } from "./showroomContext";

export interface ShowroomVehicleInput {
  id: string;
  url: string;
  /** Ground line of the 2D render (fraction of its height). */
  ground: number;
}

interface ShowroomCanvasProps {
  vehicles: readonly ShowroomVehicleInput[];
  /** The pinned showroom section that contains the 2D proxies. */
  root: HTMLElement;
  reducedMotion: boolean;
  lowPower: boolean;
}

/** Floor disc under the inspected car, so orbiting never reveals the flat 2D stage behind. */
function InspectionFloor({ reducedMotion }: { reducedMotion: boolean }) {
  const runtime = useRuntime();
  const mesh = useRef<Mesh>(null);
  const inspecting = useShowroom((s) => s.inspecting);
  useFrame((_, delta) => {
    const m = mesh.current;
    if (!m) return;
    const mat = m.material as MeshStandardMaterial;
    const want = inspecting ? 1 : 0;
    mat.opacity = reducedMotion ? want : mat.opacity + (want - mat.opacity) * Math.min(1, delta * 3);
    m.visible = mat.opacity > 0.01;
    const v = inspecting && runtime.vehicles.get(inspecting);
    if (v) m.position.x = v.group.position.x;
  });
  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2} position-y={-0.002} visible={false}>
      <circleGeometry args={[14, 96]} />
      <meshStandardMaterial color="#070809" roughness={1} metalness={0} transparent opacity={0} />
    </mesh>
  );
}

/**
 * The homepage's single WebGL canvas. Vehicles load in exhibition order (active first, the next
 * one after it), follow their 2D proxies during the scroll sequence, and switch to in-place
 * inspection through the showroom store.
 */
export default function ShowroomCanvas({ vehicles, root, reducedMotion, lowPower }: ShowroomCanvasProps) {
  const runtime = useMemo(() => createRuntime(), []);
  const [loaded, setLoaded] = useState<readonly string[]>([]);
  const [onScreen, setOnScreen] = useState(true);

  const proxies = useMemo(() => {
    const list: (VehicleProxy & { ground: number })[] = [];
    vehicles.forEach((v) => {
      const sceneEl = root.querySelector<HTMLElement>(`[data-scene][data-vehicle="${v.id}"]`);
      const figure = sceneEl?.querySelector<HTMLElement>('[data-layer="vehicle"]');
      const config = getVehicleModel(v.id);
      if (sceneEl && figure && config) list.push({ id: v.id, url: v.url, config, figure, sceneEl, ground: v.ground });
    });
    return list;
  }, [vehicles, root]);

  const reference = useMemo(() => {
    const first = root.querySelector<HTMLElement>('[data-scene="0"] [data-layer="vehicle"]');
    const ground = vehicles[0]?.ground ?? 0.9;
    return first ? { figure: first, ground } : null;
  }, [root, vehicles]);

  const handleLoaded = useCallback((id: string) => setLoaded((l) => (l.includes(id) ? l : [...l, id])), []);

  // Render only while the showroom is on screen.
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    io.observe(root);
    return () => io.disconnect();
  }, [root]);

  useEffect(() => {
    showroom.setMounted(true);
    // Development-only handle for browser QA scripts.
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __showroom: { store: showroom, runtime } });
    return () => showroom.setMounted(false);
  }, [runtime]);

  if (!reference) return null;

  return (
    <Canvas
      frameloop={onScreen ? "always" : "never"}
      dpr={lowPower ? [1, 1.5] : [1, 1.75]}
      gl={{ alpha: true, antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 0.95, powerPreference: "high-performance" }}
      camera={{ fov: 20, near: 0.1, far: 200, position: [0, 2, 15] }}
      style={{ background: "transparent" }}
    >
      <RuntimeContext value={runtime}>
        <StudioLighting shadows={false} dim={runtime.dim} />
        <InspectionLighting reducedMotion={reducedMotion} />
        <InspectionFloor reducedMotion={reducedMotion} />
        <ShowroomRig reference={reference} reducedMotion={reducedMotion} />
        {proxies.map((proxy, i) =>
          // Sequential loading: each vehicle starts once the previous one is in.
          i === 0 || loaded.includes(proxies[i - 1].id) ? (
            <Suspense key={proxy.id} fallback={null}>
              <ShowroomVehicle proxy={proxy} lowPower={lowPower} arrive={i === 0 && !reducedMotion} onLoaded={handleLoaded} />
            </Suspense>
          ) : null,
        )}
      </RuntimeContext>
    </Canvas>
  );
}
