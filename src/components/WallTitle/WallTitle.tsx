import type { CSSProperties } from "react";
import type { Vehicle } from "@/types/vehicle";
import styles from "./WallTitle.module.css";

interface WallTitleProps {
  vehicle: Pick<Vehicle, "brand" | "model">;
  /** Play the settle animation on page load. */
  entrance?: boolean;
}

/**
 * Large decorative lettering on the showroom wall, behind the vehicle.
 * Hidden from assistive tech: VehicleMetadata already announces the vehicle name.
 * Positioned by the showroom variables (--ground-y, --img-h).
 */
export default function WallTitle({ vehicle, entrance = false }: WallTitleProps) {
  const style = { "--chars": vehicle.model.length } as CSSProperties;

  return (
    <div className={entrance ? `${styles.wall} ${styles.entrance}` : styles.wall} style={style} aria-hidden="true" data-layer="wall-title">
      <span className={styles.brand}>{vehicle.brand}</span>
      <span className={styles.model}>{vehicle.model}</span>
    </div>
  );
}
