"use client";

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useProgress } from "@react-three/drei";
import type { Vehicle } from "@/types/vehicle";
import type { VehicleComponentKey } from "@/types/vehicleModel";
import { getVehicleModel } from "@/data/vehicleModels";
import VehicleCanvas, { type ViewMode } from "./Viewer/VehicleCanvas";
import VehicleModel from "./Models/VehicleModel";
import type { PreparedVehicle } from "./Models/prepareVehicle";
import ComponentCarousel from "./Inspection/ComponentCarousel";
import styles from "./VehicleInspector.module.css";

export interface VehicleInspectorProps {
  vehicles: readonly Vehicle[];
  initialId: string;
  onClose: () => void;
}

class ViewerErrorBoundary extends Component<{ fallback: (error: Error) => ReactNode; children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    return this.state.error ? this.props.fallback(this.state.error) : this.props.children;
  }
}

const media = (query: string) => typeof window !== "undefined" && window.matchMedia(query).matches;

function detectWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function LoadingIndicator() {
  const { active, progress } = useProgress();
  if (!active) return null;
  const value = Math.round(progress);
  return (
    <div className={styles.loading} role="status">
      <span className={styles.loadingLabel}>Preparing vehicle</span>
      <span className={styles.loadingTrack} aria-hidden="true">
        <span className={styles.loadingBar} style={{ transform: `scaleX(${value / 100})` }} />
      </span>
      <span className={styles.loadingValue}>{value}%</span>
    </div>
  );
}

/** Full-screen 3D inspection of one vehicle at a time, using the shared viewer. */
export default function VehicleInspector({ vehicles, initialId, onClose }: VehicleInspectorProps) {
  const available = vehicles.filter((v) => v.model3DPath && getVehicleModel(v.id));
  const [index, setIndex] = useState(() => Math.max(0, available.findIndex((v) => v.id === initialId)));
  const [mode, setMode] = useState<ViewMode>("showroom");
  const [resetToken, setResetToken] = useState(0);
  const [focus, setFocus] = useState<VehicleComponentKey | null>(null);
  const [prepared, setPrepared] = useState<{ id: string; vehicle: PreparedVehicle } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [webgl] = useState(detectWebGL);
  const [reducedMotion] = useState(() => media("(prefers-reduced-motion: reduce)"));
  const [lowPower] = useState(
    () => media("(pointer: coarse)") || media("(max-width: 767px)") || (navigator.hardwareConcurrency ?? 8) <= 4,
  );
  const closeRef = useRef<HTMLButtonElement>(null);

  const vehicle = available[index];
  const config = vehicle ? getVehicleModel(vehicle.id) : undefined;
  const url = vehicle?.model3DPath;
  const components = prepared?.id === vehicle?.id ? prepared.vehicle.components : [];

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKeyDown);
      previous?.focus();
    };
  }, [onClose]);

  const handlePrepared = useCallback(
    (v: PreparedVehicle) => {
      if (!vehicle) return;
      setPrepared({ id: vehicle.id, vehicle: v });
      if (v.missing.length) console.warn(`[viewer] ${vehicle.id}: unmatched selectors`, v.missing);
      if (process.env.NODE_ENV !== "production") (window as unknown as Record<string, unknown>).__motionVehicle = v;
    },
    [vehicle],
  );

  // One selection path for the carousel and for clicks on the real mesh.
  const selectComponent = useCallback((key: VehicleComponentKey) => {
    setMode("inspect");
    setFocus(key);
  }, []);

  const goTo = (next: number) => {
    setIndex((next + available.length) % available.length);
    setFocus(null);
    setMode("showroom");
  };

  const retry = () => {
    if (url) VehicleModel.clear(url);
    setAttempt((a) => a + 1);
  };

  return (
    <div className={styles.inspector} role="dialog" aria-modal="true" aria-labelledby="inspector-title" data-viewer>
      <div className={styles.stage}>
        {!webgl || !vehicle || !config || !url ? (
          <div className={styles.message}>
            <p>3D view is not available on this device.</p>
            <p className={styles.messageHint}>Your browser does not support WebGL, or this vehicle has no 3D model yet.</p>
          </div>
        ) : (
          <ViewerErrorBoundary
            key={`${url}-${attempt}`}
            fallback={(error) => (
              <div className={styles.message} role="alert">
                <p>The vehicle could not be loaded.</p>
                <p className={styles.messageHint}>{error.message}</p>
                <button type="button" className={styles.action} onClick={retry}>
                  Retry
                </button>
              </div>
            )}
          >
            <VehicleCanvas
              url={url}
              config={config}
              mode={mode}
              resetToken={resetToken}
              focus={focus}
              onFocus={selectComponent}
              onPrepared={handlePrepared}
              reducedMotion={reducedMotion}
              lowPower={lowPower}
            />
            <LoadingIndicator />
          </ViewerErrorBoundary>
        )}
      </div>

      <header className={styles.top}>
        <div className={styles.title}>
          <span className={styles.eyebrow}>
            {(focus && components.find((c) => c.key === focus)?.label) ?? (mode === "inspect" ? "Inspection" : "Showroom")}
          </span>
          <h2 id="inspector-title" className={styles.name}>
            <span className={styles.brand}>{vehicle?.brand}</span> {vehicle?.model}
          </h2>
        </div>
        <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label="Close 3D view">
          <span aria-hidden="true" />
        </button>
      </header>

      <footer className={styles.bottom}>
        {available.length > 1 && (
          <div className={styles.switcher} role="group" aria-label="Vehicle">
            <button type="button" className={styles.action} onClick={() => goTo(index - 1)} aria-label="Previous vehicle">
              ←
            </button>
            <span className={styles.counter}>
              {String(index + 1).padStart(2, "0")} / {String(available.length).padStart(2, "0")}
            </span>
            <button type="button" className={styles.action} onClick={() => goTo(index + 1)} aria-label="Next vehicle">
              →
            </button>
          </div>
        )}

        {components.length > 0 && (
          <div className={styles.carouselRow}>
            <ComponentCarousel components={components} active={focus} onSelect={selectComponent} />
          </div>
        )}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.action}
            onClick={() => {
              setFocus(null);
              setMode((m) => (m === "inspect" ? "showroom" : "inspect"));
            }}
            aria-pressed={mode === "inspect"}
          >
            {mode === "inspect" ? "Exit inspection" : "Inspect"}
          </button>
          <button
            type="button"
            className={styles.action}
            onClick={() => {
              setFocus(null);
              setResetToken((t) => t + 1);
            }}
          >
            Reset view
          </button>
        </div>
      </footer>
    </div>
  );
}
