import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { VehicleColor, VehicleImage } from "@/types/vehicle";
import type { SpecItem, VehicleSummary } from "@/data/collection";
import VehicleCard from "@/components/VehicleCard/VehicleCard";
import styles from "./VehicleDetail.module.css";

/**
 * Reusable sections of the universal vehicle page. Each section renders only from the data it is
 * given and the page omits a section when its data is absent — nothing is vehicle-specific.
 */

export function DetailSection({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section className={styles.section} aria-labelledby={`${id}-title`}>
      <header className={styles.sectionHead}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h2 id={`${id}-title`} className={styles.sectionTitle}>
          {title}
        </h2>
      </header>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  );
}

interface HeroProps {
  brand: string;
  model: string;
  category: string;
  tagline: string;
  year?: number;
  segmentLabel?: string;
  image: VehicleImage | null;
}

export function VehicleHero({ brand, model, category, tagline, year, segmentLabel, image }: HeroProps) {
  const fit = image?.groundLine !== undefined ? styles.heroContain : styles.heroCover;
  return (
    <header className={styles.hero}>
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <Link href="/collection" className={styles.back}>
          <span aria-hidden="true">←</span> Collection
        </Link>
        <span aria-hidden="true" className={styles.crumbSep}>
          /
        </span>
        <span aria-current="page">{brand}</span>
      </nav>

      <div className={styles.heroText}>
        <p className={styles.eyebrow}>
          {segmentLabel ?? category}
          {year ? ` · ${year}` : null}
        </p>
        <h1 className={styles.heroTitle}>
          <span className={styles.heroBrand}>{brand}</span>
          <span className={styles.heroModel}>{model}</span>
        </h1>
        <p className={styles.tagline}>{tagline}</p>
      </div>

      <div className={styles.heroMedia}>
        {image ? (
          <Image className={`${styles.heroImage} ${fit}`} src={image.src} alt={image.alt} fill sizes="100vw" preload fetchPriority="high" />
        ) : (
          <span className={styles.heroFallback}>Photography forthcoming</span>
        )}
        {image?.isPlaceholder && <span className={styles.note}>Temporary render — final photography pending</span>}
      </div>
    </header>
  );
}

export function VehicleIntro({ category, description }: { category: string; description?: string }) {
  return (
    <div className={styles.intro}>
      <p className={styles.introCategory}>{category}</p>
      {description && <p className={styles.introText}>{description}</p>}
    </div>
  );
}

export function VehicleSpecs({ items, indicative }: { items: readonly SpecItem[]; indicative: boolean }) {
  return (
    <div className={styles.specs}>
      <dl className={styles.specList}>
        {items.map((s) => (
          <div key={s.label} className={s.wide ? styles.specWide : undefined}>
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
      {indicative && <p className={styles.specNote}>Indicative figures — not yet verified against manufacturer data.</p>}
    </div>
  );
}

export function VehicleColors({ colors }: { colors: readonly VehicleColor[] }) {
  return (
    <ul className={styles.colors}>
      {colors.map((c) => (
        <li key={c.id} className={styles.color}>
          <span className={styles.swatch} style={{ background: c.hex }} aria-hidden="true" />
          <span className={styles.colorName}>{c.name}</span>
        </li>
      ))}
    </ul>
  );
}

/** Copy + action for the 3D studio entry (the action is the existing inspector button). */
export function InspectPanel({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className={styles.inspect}>
      <p className={styles.inspectText}>
        Explore the {name} in the studio: orbit the car and select its components for a closer look. The 3D model loads when you open it.
      </p>
      {children}
    </div>
  );
}

export function RelatedVehicles({ vehicles }: { vehicles: readonly VehicleSummary[] }) {
  return (
    <div className={styles.related}>
      <ul className={styles.relatedGrid}>
        {vehicles.map((v) => (
          <li key={v.id}>
            <VehicleCard vehicle={v} headingLevel={3} sizes="(max-width: 767px) 100vw, 33vw" />
          </li>
        ))}
      </ul>
      <Link href="/collection" className={styles.allLink}>
        View the full collection <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
