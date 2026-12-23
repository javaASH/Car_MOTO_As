import type { Vehicle } from "@/types/vehicle";
import CollectionCounter from "@/components/CollectionCounter/CollectionCounter";
import VehicleShowroom from "@/components/VehicleShowroom/VehicleShowroom";
import VehicleStage from "@/components/VehicleShowroom/VehicleStage";
import VehicleMetadata from "@/components/VehicleMetadata/VehicleMetadata";
import ScrollIndicator from "@/components/ScrollIndicator/ScrollIndicator";
import Showroom3D from "@/components/Vehicle3D/Showroom/Showroom3D";
import InspectionPanel from "@/components/Vehicle3D/Inspection/InspectionPanel";
import styles from "./HeroSection.module.css";

interface HeroSectionProps {
  /** The collection, in exhibition order. The first vehicle is shown on load. */
  vehicles: readonly Vehicle[];
}

export default function HeroSection({ vehicles }: HeroSectionProps) {
  const models = vehicles.flatMap((v) =>
    v.model3DPath ? [{ id: v.id, url: v.model3DPath, ground: v.heroImage.groundLine ?? 0.9 }] : [],
  );
  const names = vehicles.map(({ id, brand, model }) => ({ id, brand, model }));

  return (
    <VehicleShowroom className={styles.hero} labelledBy="hero-title">
      <div className={styles.lighting} aria-hidden="true" />

      <div className={styles.inner}>
        <div className={styles.topRow}>
          <p className={styles.eyebrow}>Automotive Collection</p>
          <CollectionCounter current={1} total={vehicles.length} />
        </div>

        <div className={styles.intro}>
          <h1 id="hero-title" className={styles.headline}>
            <span>Engineered</span> <span>to move.</span>
          </h1>
          <p className={styles.lede}>Discover the art of automotive engineering.</p>
        </div>

        <VehicleStage vehicles={vehicles} featured />

        <div className={styles.bottomRow}>
          <div className={styles.metaStack}>
            {vehicles.map((vehicle, index) => (
              <div
                key={vehicle.id}
                className={index === 0 ? styles.metaItem : `${styles.metaItem} ${styles.metaLater}`}
                data-meta={index}
              >
                <VehicleMetadata vehicle={vehicle} />
              </div>
            ))}
          </div>
          <ScrollIndicator />
        </div>
      </div>

      <Showroom3D vehicles={models} />
      <InspectionPanel vehicles={names} />
    </VehicleShowroom>
  );
}
