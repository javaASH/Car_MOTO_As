import type { CSSProperties } from "react";
import type { Vehicle } from "@/types/vehicle";
import styles from "./WallTitle.module.css";

interface WallTitleProps {
  vehicle: Pick<Vehicle, "brand" | "model">;
}

/**
 * Large decorative lettering on the showroom wall, behind the vehicle.
 * Hidden from assistive tech: VehicleMetadata already announces the vehicle name.
 * Positioned by the showroom variables set in HeroSection (--ground-y, --img-h).
 */
export default function WallTitle({ vehicle }: WallTitleProps) {
  const style = { "--chars": vehicle.model.length } as CSSProperties;

  return (
    <div className={styles.wall} style={style} aria-hidden="true" data-layer="wall-title">
      <span className={styles.brand}>{vehicle.brand}</span>
      <span className={styles.model}>{vehicle.model}</span>
    </div>
  );
}
