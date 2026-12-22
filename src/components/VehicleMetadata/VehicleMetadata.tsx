import type { Vehicle } from "@/types/vehicle";
import styles from "./VehicleMetadata.module.css";

interface VehicleMetadataProps {
  vehicle: Pick<Vehicle, "brand" | "model" | "tagline">;
}

export default function VehicleMetadata({ vehicle }: VehicleMetadataProps) {
  return (
    <div className={styles.meta}>
      <h2 className={styles.name}>
        <span className={styles.brand}>{vehicle.brand}</span>{" "}
        <span className={styles.model}>{vehicle.model}</span>
      </h2>
      <p className={styles.tagline}>{vehicle.tagline}</p>
    </div>
  );
}
