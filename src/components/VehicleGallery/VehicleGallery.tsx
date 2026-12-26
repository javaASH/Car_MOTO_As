"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type { GalleryGroup } from "@/data/collection";
import styles from "./VehicleGallery.module.css";

// The viewer is only needed once a photo is opened.
const ImageViewer = dynamic(() => import("./ImageViewer"), { ssr: false });

const PAGE = 9;

interface VehicleGalleryProps {
  /** Non-empty categories from the vehicle's media definition (see `galleryGroups`). */
  groups: readonly GalleryGroup[];
  vehicleName: string;
}

/**
 * Photography for one vehicle, by category. Thumbnails load lazily at their own aspect ratio (no
 * layout shift); opening one shows the full-screen viewer. Driven entirely by the media data.
 */
export default function VehicleGallery({ groups, vehicleName }: VehicleGalleryProps) {
  const [active, setActive] = useState(groups[0]?.key);
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<number | null>(null);
  const group = groups.find((g) => g.key === active) ?? groups[0];
  if (!group) return null;
  const visible = group.images.slice(0, shown);

  return (
    <div className={styles.gallery}>
      {groups.length > 1 && (
        <div className={styles.tabs} role="group" aria-label={`${vehicleName} photography`}>
          {groups.map((g) => (
            <button
              key={g.key}
              type="button"
              className={styles.tab}
              aria-pressed={g.key === group.key}
              onClick={() => {
                setActive(g.key);
                setShown(PAGE);
              }}
            >
              {g.label} <span className={styles.tabCount}>{String(g.images.length).padStart(2, "0")}</span>
            </button>
          ))}
        </div>
      )}

      <ul className={styles.grid}>
        {visible.map((img, i) => (
          <li key={img.src} className={i === 0 ? styles.lead : undefined}>
            <button type="button" className={styles.thumb} onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1} of ${group.images.length}: ${img.alt}`}>
              <Image
                src={img.src}
                alt=""
                width={img.width}
                height={img.height}
                sizes={i === 0 ? "(max-width: 767px) 100vw, 66vw" : "(max-width: 767px) 50vw, 33vw"}
                loading="lazy"
                className={styles.image}
              />
            </button>
          </li>
        ))}
      </ul>

      {group.images.length > shown && (
        <button type="button" className={styles.more} onClick={() => setShown((n) => n + PAGE)}>
          Show more photos ({group.images.length - shown})
        </button>
      )}

      {open !== null && (
        <ImageViewer images={group.images} label={group.label} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}
