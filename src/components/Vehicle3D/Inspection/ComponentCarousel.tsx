"use client";

import { useEffect, useRef } from "react";
import type { VehicleComponentKey } from "@/types/vehicleModel";
import type { ComponentSummary } from "../showroomStore";
import styles from "./ComponentCarousel.module.css";

interface ComponentCarouselProps {
  components: readonly ComponentSummary[];
  active: VehicleComponentKey | null;
  onSelect: (key: VehicleComponentKey) => void;
}

/**
 * Horizontal component strip at the bottom of inspection. Built only from the vehicle's mapped
 * components; selection state comes from the single inspection store, so picking a part on the
 * car and picking it here always agree.
 */
export default function ComponentCarousel({ components, active, onSelect }: ComponentCarouselProps) {
  const track = useRef<HTMLUListElement>(null);

  // Keep the active item in view (horizontal scroll of the strip only, never the page).
  useEffect(() => {
    const list = track.current;
    const item = list?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!list || !item) return;
    const left = item.offsetLeft - list.clientWidth / 2 + item.offsetWidth / 2;
    list.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  if (!components.length) return null;

  return (
    <nav className={styles.carousel} aria-label="Vehicle components">
      <span className={styles.label} aria-hidden="true">
        Components
      </span>
      <ul ref={track} className={styles.track}>
        {components.map((c) => (
          <li key={c.key}>
            <button type="button" className={styles.item} aria-pressed={active === c.key} onClick={() => onSelect(c.key)}>
              {c.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
