import type { CSSProperties } from "react";
import type { Vehicle } from "@/types/vehicle";
import CollectionCounter from "@/components/CollectionCounter/CollectionCounter";
import WallTitle from "@/components/WallTitle/WallTitle";
import ExhibitionPlatform from "@/components/ExhibitionPlatform/ExhibitionPlatform";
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

const DEFAULT_GROUND_LINE = 0.9;

export default function HeroSection({ vehicle, position, total }: HeroSectionProps) {
  const { heroImage } = vehicle;

  // Feeds the showroom coordinate system (see .showroom in the CSS module).
  const showroomStyle = {
    "--img-ratio": heroImage.height / heroImage.width,
    "--ground": heroImage.groundLine ?? DEFAULT_GROUND_LINE,
  } as CSSProperties;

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

        <div className={styles.showroom} style={showroomStyle} data-showroom={vehicle.id}>
          <div className={styles.architecture} aria-hidden="true" data-layer="architecture" />
          <WallTitle vehicle={vehicle} />
          <ExhibitionPlatform />
          <HeroCar image={heroImage} />
        </div>

        <div className={styles.bottomRow}>
          <VehicleMetadata vehicle={vehicle} />
          <ScrollIndicator />
        </div>
      </div>
    </section>
  );
}
