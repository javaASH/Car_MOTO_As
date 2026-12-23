"use client";

import { useEffect, useRef } from "react";
import { showroom, useShowroom } from "../showroomStore";
import styles from "./InspectionPanel.module.css";

interface InspectionPanelProps {
  vehicles: readonly { id: string; brand: string; model: string }[];
}

/** In-place inspection UI over the homepage showroom: vehicle, selected part, part list, back/exit. */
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
    <div className={styles.panel} role="region" aria-label={`Inspecting ${vehicle.brand} ${vehicle.model}`}>
      <div className={styles.head}>
        <p className={styles.eyebrow}>Inspection</p>
        <button ref={exitRef} type="button" className={styles.close} onClick={() => showroom.exit()} aria-label="Exit inspection">
          <span aria-hidden="true" />
        </button>
      </div>

      <h2 className={styles.vehicle}>
        <span className={styles.brand}>{vehicle.brand}</span> {vehicle.model}
      </h2>

      <div className={styles.detail} aria-live="polite">
        {selected ? (
          <>
            <p className={styles.part}>{selected.label}</p>
            {selected.description && <p className={styles.description}>{selected.description}</p>}
          </>
        ) : (
          <p className={styles.hint}>Select a part of the car. Drag to rotate, scroll to zoom.</p>
        )}
      </div>

      {components.length > 0 && (
        <ul className={styles.parts} aria-label="Components">
          {components.map((c) => (
            <li key={c.key}>
              <button type="button" className={styles.chip} aria-pressed={focus === c.key} onClick={() => showroom.focus(c.key)}>
                {c.label}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className={styles.actions}>
        {selected && (
          <button type="button" className={styles.action} onClick={() => showroom.focus(null)}>
            ← Back to vehicle
          </button>
        )}
        <button type="button" className={styles.action} onClick={() => showroom.exit()}>
          Exit inspection
        </button>
      </div>
    </div>
  );
}
