"use client";

import { Suspense, useCallback, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import { ACESFilmicToneMapping, Vector3 } from "three";
import type { VehicleComponentKey, VehicleModelConfig } from "@/types/vehicleModel";
import VehicleModel from "../Models/VehicleModel";
import ModelGate from "../Models/ModelGate";
import type { PreparedVehicle } from "../Models/prepareVehicle";
import StudioLighting from "../Lighting/StudioLighting";
import ComponentSpotlight, { type SpotTarget } from "../Lighting/ComponentSpotlight";

/** The overlay viewer always uses the inspection preset (models face +Z here, hence the rig rotation). */
const INSPECTION_MODE = { current: 1 };
import ShowroomFloor, { PLINTH_HEIGHT } from "./ShowroomFloor";
import CameraRig, { type ViewMode } from "../Camera/CameraRig";

interface VehicleCanvasProps {
  url: string;
  config: VehicleModelConfig;
  mode: ViewMode;
  resetToken: number;
  focus: VehicleComponentKey | null;
  onFocus: (key: VehicleComponentKey) => void;
  onPrepared: (vehicle: PreparedVehicle) => void;
  /** The model failed to load (reported instead of thrown; the viewer shows its own message). */
  onLoadError: (message: string) => void;
  reducedMotion: boolean;
  lowPower: boolean;
}

/** One scene for every vehicle: the vehicle-specific parts come from `config`. */
export default function VehicleCanvas({ url, config, mode, resetToken, focus, onFocus, onPrepared, onLoadError, reducedMotion, lowPower }: VehicleCanvasProps) {
  // Tagged with its URL so a vehicle switch never frames the new car with the old car's bounds.
  const exposure = useMemo(() => ({ current: config.exposure ?? 1 }), [config.exposure]);
  const spot = useRef<SpotTarget | null>(null);
  const [ready, setReady] = useState<{ url: string; vehicle: PreparedVehicle } | null>(null);
  const vehicle = ready?.url === url ? ready.vehicle : null;

  const handleReady = useCallback(
    (prepared: PreparedVehicle) => {
      setReady({ url, vehicle: prepared });
      onPrepared(prepared);
    },
    [url, onPrepared],
  );

  const worldBox = useMemo(
    () => (vehicle ? vehicle.box.clone().translate(new Vector3(0, PLINTH_HEIGHT, 0)) : null),
    [vehicle],
  );
  const focusAnchors = useMemo(() => {
    const component = focus && vehicle?.components.find((c) => c.key === focus);
    return component
      ? {
          anchors: (component.focus?.frame === "whole" ? [component.box] : component.anchors).map((a) => a.clone().translate(new Vector3(0, PLINTH_HEIGHT, 0))),
          config: component.focus,
          spotlight: config.spotlight,
        }
      : null;
  }, [focus, vehicle, config.spotlight]);
  const size = vehicle?.box.getSize(new Vector3()) ?? new Vector3(2, 1.3, 4.6);

  return (
    <Canvas
      shadows={lowPower ? false : "percentage"}
      dpr={lowPower ? [1, 1.5] : [1, 2]}
      gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 0.95, powerPreference: "high-performance" }}
      camera={{ fov: 32, near: 0.1, far: 100, position: [6, 2, 8] }}
    >
      <color attach="background" args={["#090a0b"]} />
      <fog attach="fog" args={["#090a0b", 14, 30]} />
      <StudioLighting mode={INSPECTION_MODE} exposure={exposure} rotationY={-Math.PI / 2} shadows={!lowPower} />

      <Suspense fallback={null}>
        <ModelGate key={url} url={url} onError={onLoadError}>
          <VehicleModel
            key={url}
            url={url}
            config={config}
            lowPower={lowPower}
            baseY={PLINTH_HEIGHT}
            onReady={handleReady}
            onPick={(key) => {
              if (key) onFocus(key);
            }}
          />
        </ModelGate>
        {vehicle && <ShowroomFloor width={size.x} length={size.z} shadowResolution={lowPower ? 512 : 1024} />}
      </Suspense>

      <CameraRig
        box={worldBox ?? null}
        mode={mode}
        resetToken={resetToken}
        focus={focusAnchors}
        azimuth={config.camera.azimuth}
        polar={config.camera.polar}
        reducedMotion={reducedMotion}
        spot={spot}
      />
      <ComponentSpotlight target={spot} reducedMotion={reducedMotion} />
      <AdaptiveDpr pixelated={false} />
    </Canvas>
  );
}

export type { ViewMode };
