"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { VehicleImage } from "@/types/vehicle";
import styles from "./ImageViewer.module.css";

interface ImageViewerProps {
  images: readonly VehicleImage[];
  /** Category name shown with the position ("Exterior · 02 / 06"). */
  label: string;
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}

/**
 * Full-screen photo viewer: Escape / close button, arrow keys and buttons for previous/next, swipe
 * on touch. Focus moves into the dialog, stays there, and returns to the opening control; the page
 * behind does not scroll. Only the current photo is requested.
 */
export default function ImageViewer({ images, label, index, onIndex, onClose }: ImageViewerProps) {
  const dialog = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipe = useRef<number | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const image = images[index];
  const count = images.length;
  const go = (step: number) => onIndex((index + step + count) % count);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.documentElement.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
    } else if (e.key === "ArrowRight" && count > 1) go(1);
    else if (e.key === "ArrowLeft" && count > 1) go(-1);
    else if (e.key === "Tab") {
      // Keep focus inside the dialog.
      const focusable = dialog.current?.querySelectorAll<HTMLElement>("button:not([disabled])");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  if (!image) return null;
  const position = `${String(index + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;

  return (
    <div
      ref={dialog}
      className={styles.viewer}
      role="dialog"
      aria-modal="true"
      aria-label={`${label} photo ${index + 1} of ${count}`}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") swipe.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (swipe.current === null) return;
        const dx = e.clientX - swipe.current;
        swipe.current = null;
        if (Math.abs(dx) > 48 && count > 1) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className={styles.top}>
        <p className={styles.position}>
          {label} <span aria-hidden="true">·</span> {position}
        </p>
        <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label="Close photo viewer">
          <span aria-hidden="true" />
        </button>
      </div>

      <figure className={styles.stage}>
        <div className={styles.frame}>
          {failed === image.src ? (
            <p className={styles.missing}>This photo could not be loaded.</p>
          ) : (
            <Image
            key={image.src}
            className={styles.image}
            src={image.src}
            alt={image.alt}
            fill
            sizes="100vw"
            loading="eager"
            onError={() => setFailed(image.src)}
            />
          )}
        </div>
        <figcaption className={styles.caption}>{image.alt}</figcaption>
      </figure>

      {count > 1 && (
        <>
          <button type="button" className={`${styles.nav} ${styles.prev}`} onClick={() => go(-1)} aria-label="Previous photo">
            <span aria-hidden="true">←</span>
          </button>
          <button type="button" className={`${styles.nav} ${styles.next}`} onClick={() => go(1)} aria-label="Next photo">
            <span aria-hidden="true">→</span>
          </button>
        </>
      )}
    </div>
  );
}
