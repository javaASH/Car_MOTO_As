"use client";

import { use, useEffect, useLayoutEffect, useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import type { Mesh } from "three";
import type { VehicleComponentKey, VehicleModelConfig } from "@/types/vehicleModel";
import { prepareVehicle, type PreparedVehicle } from "./prepareVehicle";
import { applyLowPowerMaterials, instantiate, modelCache } from "./modelCache";

interface VehicleModelProps {
  url: string;
  config: VehicleModelConfig;
  /** Low-power devices skip the transmission pass (refractive glass). */
  lowPower: boolean;
  /** Height the car stands at (e.g. top of a plinth). */
  baseY?: number;
  onReady: (vehicle: PreparedVehicle) => void;
  /** Click on the real mesh: the mapped component, or null for an unmapped part. Drags are ignored. */
  onPick?: (component: VehicleComponentKey | null) => void;
}

/**
 * Renders one vehicle through the shared model cache: suspends until the model is loaded, clones
 * an independent instance for this viewer, prepares it (grounding, wheel pivots, components) and
 * holds a cache reference while mounted. Unmounting releases the reference; the cache decides
 * when the shared resources can be disposed.
 */
export default function VehicleModel({ url, config, lowPower, baseY = 0, onReady, onPick }: VehicleModelProps) {
  const gltf = use(modelCache.load(url));
  // One instance per mounted viewer (cloning creates plain objects only — no GPU resources).
  const instance = useMemo(() => instantiate(gltf), [gltf]);
  const prepared = useMemo(() => prepareVehicle(instance, config), [instance, config]);

  useEffect(() => modelCache.acquire(url), [url]);

  useLayoutEffect(() => {
    instance.traverse((o) => {
      if ((o as Mesh).isMesh) o.castShadow = true;
    });
  }, [instance]);

  useLayoutEffect(() => (lowPower ? applyLowPowerMaterials(instance) : undefined), [instance, lowPower]);

  useLayoutEffect(() => {
    onReady(prepared);
  }, [prepared, onReady]);

  const handleClick = onPick
    ? (e: ThreeEvent<MouseEvent>) => {
        if (e.delta > 6) return;
        e.stopPropagation();
        onPick(prepared.componentOf.get(e.object as Mesh) ?? null);
      }
    : undefined;

  return (
    <group position-y={baseY} onClick={handleClick}>
      {/* dispose={null}: the instance shares the cache's resources; the cache disposes them. */}
      <primitive object={instance} dispose={null} />
    </group>
  );
}

VehicleModel.preload = (url: string) => modelCache.preload(url);
VehicleModel.retry = (url: string) => modelCache.retry(url);
