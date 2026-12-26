"use client";
/* eslint-disable react-hooks/immutability -- the render loop mutates Three.js objects and shared runtime refs imperatively, by design (R3F useFrame). */

import { useCallback, useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import ContactShadows from "../Lighting/ContactShadows";
import gsap from "gsap";
import { MathUtils, Vector3, type Group } from "three";
import type { VehicleComponentKey, VehicleModelConfig } from "@/types/vehicleModel";
import VehicleModel from "../Models/VehicleModel";
import type { PreparedVehicle } from "../Models/prepareVehicle";
import { showroom } from "../showroomStore";
import { REFERENCE_LENGTH, SHOWROOM_YAW, useRuntime } from "./showroomContext";

export interface VehicleProxy {
  id: string;
  url: string;
  config: VehicleModelConfig;
  /** The 2D figure the Phase 2 timeline animates; this vehicle mirrors its x and visibility. */
  figure: HTMLElement;
  /** The scene element, flagged once the 3D model replaces the image. */
  sceneEl: HTMLElement;
}

/** Whether the Phase 2 timeline currently shows a vehicle's 2D figure (GSAP owns its opacity). */
export function isProxyShown(figure: HTMLElement) {
  return !(figure.style.visibility === "hidden" || Number(gsap.getProperty(figure, "opacity")) < 0.02);
}

interface ShowroomVehicleProps {
  proxy: VehicleProxy;
  lowPower: boolean;
  /** Play the arrival from the left once loaded (first vehicle, page at the top). */
  arrive: boolean;
}

/**
 * One 3D vehicle in the scroll showroom. GSAP keeps animating the (now invisible) 2D figure;
 * each frame this group copies the figure's x offset and visibility, converted to metres along
 * the travel line, and rolls the wheels by the distance travelled. Nothing here writes to the DOM
 * or to anything GSAP animates.
 */
export default function ShowroomVehicle({ proxy, lowPower, arrive }: ShowroomVehicleProps) {
  const runtime = useRuntime();
  const group = useRef<Group>(null);
  const [prepared, setPrepared] = useState<PreparedVehicle | null>(null);
  // The contact shadow is rendered once, so wait until the car has actually been on screen.
  const [shown, setShown] = useState(false);
  const size = prepared?.box.getSize(new Vector3());
  // Equal presence: each car is shown at the reference length (within ±8 % of its true size).
  const presence = size ? MathUtils.clamp(REFERENCE_LENGTH / size.z, 0.92, 1.08) : 1;

  // Registration happens after commit, when the group ref is guaranteed to be attached.
  useEffect(() => {
    if (!prepared || !group.current) return;
    const { sceneEl, id, config } = proxy;
    runtime.vehicles.set(id, { group: group.current, prepared, config });
    sceneEl.setAttribute("data-model-ready", "");
    showroom.setReady(id, prepared.components.map(({ key, label, description }) => ({ key, label, description })));
    return () => {
      sceneEl.removeAttribute("data-model-ready");
      runtime.vehicles.delete(id);
      showroom.unready(id);
    };
  }, [prepared, proxy, runtime]);

  // Arrival from the left: GSAP owns runtime.intro.px; this component only reads it.
  useEffect(() => {
    if (!prepared || !arrive || runtime.intro.played || window.scrollY > 4) return;
    const { figure } = proxy;
    runtime.intro.px = -(figure.getBoundingClientRect().right + 40);
    const tween = gsap.to(runtime.intro, { px: 0, duration: 2.2, ease: "power3.out", delay: 0.15, onComplete: () => { runtime.intro.played = true; } });
    // Inspection starting mid-arrival: complete the arrival first so the car is on its mark.
    const unsubscribe = showroom.subscribe(() => {
      if (showroom.get().inspecting && tween.isActive()) tween.progress(1);
    });
    return () => {
      unsubscribe();
      // Started (not just a Strict Mode re-run): never replay it when the vehicle remounts.
      if (tween.progress() > 0) runtime.intro.played = true;
      tween.kill();
      runtime.intro.px = 0;
    };
  }, [prepared, arrive, proxy, runtime]);

  useFrame(() => {
    const g = group.current;
    const { layout } = runtime;
    if (!g || !prepared || !layout.valid) return;
    const { figure } = proxy;
    const sceneEl = figure.offsetParent as HTMLElement | null;
    if (!sceneEl) return;

    const x = Number(gsap.getProperty(figure, "x")) || 0;
    const hidden = !isProxyShown(figure);
    const rest = sceneEl.getBoundingClientRect().left + figure.offsetLeft + figure.offsetWidth / 2 - layout.canvasLeft;
    const intro = arrive ? runtime.intro.px : 0;
    const X = (rest + x + intro - layout.gx) / layout.ppm;

    // Scrolling is locked while inspecting, so the proxies (and therefore X) hold still.
    const inspecting = showroom.get().inspecting;
    g.visible = inspecting ? inspecting === proxy.id : !hidden;
    if (g.visible && !shown) setShown(true);
    g.position.x = X;
    const roll = -X / (prepared.wheelRadius * presence);
    for (const w of prepared.wheels) w.rotation.x = roll;
  });

  const onPick = useCallback(
    (key: VehicleComponentKey | null) => {
      const s = showroom.get();
      if (s.inspecting === proxy.id) {
        if (key) showroom.focus(key);
      } else if (!s.inspecting && group.current?.visible && Math.abs(group.current.position.x) < 1) {
        showroom.enter(proxy.id);
      }
    },
    [proxy.id],
  );

  return (
    <group ref={group} rotation-y={SHOWROOM_YAW} scale={presence} visible={false}>
      <VehicleModel url={proxy.url} config={proxy.config} lowPower={lowPower} onReady={setPrepared} onPick={onPick} />
      {size && shown && (
        <ContactShadows
          position-y={0.003}
          scale={[size.x * 1.6, size.z * 1.25]}
          resolution={lowPower ? 256 : 512}
          opacity={0.75}
          blur={2.4}
          far={1}
          frames={1}
          color="#000000"
        />
      )}
    </group>
  );
}
