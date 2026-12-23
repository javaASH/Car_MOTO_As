"use client";

import { useLayoutEffect, useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import type { Mesh, MeshPhysicalMaterial } from "three";
import type { VehicleComponentKey, VehicleModelConfig } from "@/types/vehicleModel";
import { prepareVehicle, type PreparedVehicle } from "./prepareVehicle";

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

/** Geometry is meshopt-compressed (decoder bundled, no CDN); Draco is not used. */
const useVehicleGLTF = (url: string) => useGLTF(url, false, true);

export default function VehicleModel({ url, config, lowPower, baseY = 0, onReady, onPick }: VehicleModelProps) {
  const { scene } = useVehicleGLTF(url);
  const prepared = useMemo(() => prepareVehicle(scene, config), [scene, config]);

  useLayoutEffect(() => {
    scene.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        const mat = m as MeshPhysicalMaterial;
        if (mat.userData.authoredTransmission === undefined) mat.userData.authoredTransmission = mat.transmission ?? 0;
        if (mat.userData.authoredTransmission > 0) {
          mat.transmission = lowPower ? 0 : mat.userData.authoredTransmission;
          mat.needsUpdate = true;
        }
      }
    });
  }, [scene, lowPower]);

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
      <primitive object={scene} />
    </group>
  );
}

VehicleModel.preload = (url: string) => useGLTF.preload(url, false, true);
VehicleModel.clear = (url: string) => useGLTF.clear(url);
