"use client";

import { useEffect, useRef } from "react";
import { brandName } from "@/data/navigation";
import { showroom, useShowroom } from "../showroomStore";
import ComponentCarousel from "./ComponentCarousel";
import styles from "./InspectionPanel.module.css";

interface InspectionPanelProps {
  vehicles: readonly { id: string; brand: string; model: string }[];
}

/**
 * Full-screen inspection chrome over the homepage showroom: a compact top bar (identity, vehicle,
 * selected part, back/exit) and a bottom component carousel. The car keeps the rest of the screen.
 */
export default function InspectionPanel({ vehicles }: InspectionPanelProps) {
  const inspecting = useShowroom((s) => s.inspecting);
  const focus = useShowroom((s) => s.focus);
  const ready = useShowroom((s) => s.ready);
  const exitRef = useRef<HTMLButtonElement>(null);

  const vehicle = vehicles.find((v) => v.id === inspecting);
  const components = inspecting ? (ready[inspecting] ?? []) : [];
  const selected = components.find((c) => c.key === focus);

  useEffect(() => {
    if (!inspecting) return;
    const previous = document.activeElement as HTMLElement | null;
    exitRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (showroom.get().focus) showroom.focus(null);
      else showroom.exit();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [inspecting]);

  if (!vehicle) return null;

  return (
    <div className={styles.chrome} role="region" aria-label={`Inspecting ${vehicle.brand} ${vehicle.model}`}>
      <header className={styles.top}>
        <p className={styles.identity}>
          <span className={styles.brandMark}>{brandName}</span>
          <span className={styles.sep} aria-hidden="true" />
          <span className={styles.vehicle}>
            <span className={styles.make}>{vehicle.brand}</span> {vehicle.model}
          </span>
          {selected && (
            <>
              <span className={styles.slash} aria-hidden="true">/</span>
              <span key={selected.key} className={styles.part}>{selected.label}</span>
            </>
          )}
        </p>
        <div className={styles.actions}>
          {selected && (
            <button type="button" className={styles.action} onClick={() => showroom.focus(null)}>
              ← Vehicle
            </button>
          )}
          <button ref={exitRef} type="button" className={styles.exit} onClick={() => showroom.exit()} aria-label="Exit inspection">
            <span className={styles.exitLabel}>Exit</span>
            <span className={styles.cross} aria-hidden="true" />
          </button>
        </div>
      </header>

      <footer className={styles.bottom}>
        <p className={styles.caption} aria-live="polite">
          {selected ? (
            <span key={selected.key} className={styles.captionText}>
              <strong>{selected.label}</strong> — {selected.description ?? "Selected component."}
            </span>
          ) : (
            <span className={styles.captionText}>Select a part on the car or below · drag to rotate · scroll to zoom</span>
          )}
        </p>
        <ComponentCarousel components={components} active={focus} onSelect={(key) => showroom.focus(key)} />
      </footer>
    </div>
  );
}
