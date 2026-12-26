import Image from "next/image";
import Link from "next/link";
import type { VehicleSummary } from "@/data/collection";
import styles from "./VehicleCard.module.css";

interface VehicleCardProps {
  vehicle: VehicleSummary;
  /** Heading level inside the surrounding document outline. */
  headingLevel?: 2 | 3;
  /** Load the image eagerly (only for cards that are above the fold on load). */
  eager?: boolean;
  sizes?: string;
}

/**
 * One vehicle in the collection: image, identity and a short factual line, all from the vehicle's
 * summary. The whole card is a single link to the vehicle page. Works for any registered vehicle.
 */
export default function VehicleCard({
  vehicle,
  headingLevel = 2,
  eager = false,
  sizes = "(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw",
}: VehicleCardProps) {
  const { href, brand, model, category, segmentLabel, year, image, highlight, inspectable } = vehicle;
  const Heading = headingLevel === 2 ? "h2" : "h3";
  // Cut-out renders (with a ground line) sit on the studio floor; photographs fill the frame.
  const fit = image?.groundLine !== undefined ? styles.contain : styles.cover;

  return (
    <article className={styles.card}>
      <Link href={href} className={styles.link}>
        <div className={styles.media}>
          {image ? (
            <Image
              className={`${styles.image} ${fit}`}
              src={image.src}
              alt={image.alt}
              fill
              sizes={sizes}
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager ? "high" : "auto"}
            />
          ) : (
            <span className={styles.fallback} aria-hidden="true">
              Photography forthcoming
            </span>
          )}
          {image?.isPlaceholder && <span className={styles.note}>Temporary render</span>}
        </div>

        <div className={styles.body}>
          <p className={styles.eyebrow}>
            {segmentLabel ?? category}
            {year ? <span> · {year}</span> : null}
          </p>
          <Heading className={styles.name}>
            <span className={styles.brand}>{brand}</span> <span className={styles.model}>{model}</span>
          </Heading>
          <p className={styles.highlight}>{highlight}</p>
          <p className={styles.footer}>
            <span className={styles.cta}>
              View vehicle <span aria-hidden="true">→</span>
            </span>
            {inspectable && <span className={styles.badge}>3D inspection</span>}
          </p>
        </div>
      </Link>
    </article>
  );
}
