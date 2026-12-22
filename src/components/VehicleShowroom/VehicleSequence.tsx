import type { Vehicle } from "@/types/vehicle";
import CollectionCounter from "@/components/CollectionCounter/CollectionCounter";
import VehicleMetadata from "@/components/VehicleMetadata/VehicleMetadata";
import VehicleStage from "./VehicleStage";
import styles from "./VehicleSequence.module.css";

interface VehicleSequenceProps {
  vehicles: readonly Vehicle[];
}

/**
 * Fallback for small screens and reduced motion: the vehicles after the first are shown
 * one after another with normal vertical scrolling. Hidden (display: none) in the pinned
 * cinematic experience, so its images are never requested there.
 */
export default function VehicleSequence({ vehicles }: VehicleSequenceProps) {
  const total = vehicles.length;

  return (
    <div className={styles.sequence}>
      {vehicles.slice(1).map((vehicle, offset) => {
        const position = offset + 2;
        const headingId = `vehicle-${vehicle.id}`;
        return (
          <section key={vehicle.id} className={styles.panel} aria-labelledby={headingId}>
            <div className={styles.top}>
              <p className={styles.label} id={headingId}>
                {vehicle.brand} {vehicle.model}
              </p>
              <CollectionCounter current={position} total={total} />
            </div>
            <VehicleStage vehicles={[vehicle]} className={styles.stage} />
            <div className={styles.bottom}>
              <VehicleMetadata vehicle={vehicle} />
            </div>
          </section>
        );
      })}
    </div>
  );
}
