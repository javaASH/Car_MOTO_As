import type { Vehicle } from "@/types/vehicle";
import CollectionCounter from "@/components/CollectionCounter/CollectionCounter";
import HeroCar from "@/components/HeroCar/HeroCar";
import VehicleMetadata from "@/components/VehicleMetadata/VehicleMetadata";
import ScrollIndicator from "@/components/ScrollIndicator/ScrollIndicator";
import styles from "./HeroSection.module.css";

interface HeroSectionProps {
  vehicle: Vehicle;
  /** 1-based position of `vehicle` within the collection. */
  position: number;
  total: number;
}

export default function HeroSection({ vehicle, position, total }: HeroSectionProps) {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.lighting} aria-hidden="true" />

      <div className={styles.inner}>
        <div className={styles.topRow}>
          <p className={styles.eyebrow}>Automotive Collection</p>
          <CollectionCounter current={position} total={total} />
        </div>

        <div className={styles.intro}>
          <h1 id="hero-title" className={styles.headline}>
            <span>Engineered</span> <span>to move.</span>
          </h1>
          <p className={styles.lede}>Discover the art of automotive engineering.</p>
        </div>

        <div className={styles.carRow}>
          <HeroCar image={vehicle.heroImage} />
        </div>

        <div className={styles.bottomRow}>
          <VehicleMetadata vehicle={vehicle} />
          <ScrollIndicator />
        </div>
      </div>
    </section>
  );
}
