import type { CSSProperties } from "react";
import type { Vehicle } from "@/types/vehicle";
import WallTitle from "@/components/WallTitle/WallTitle";
import HeroCar from "@/components/HeroCar/HeroCar";
import styles from "./VehicleStage.module.css";

const DEFAULT_GROUND_LINE = 0.9;

interface VehicleSceneProps {
  vehicle: Vehicle;
  index: number;
  /** Play the Phase 1 entrance animation (first vehicle on page load only). */
  entrance?: boolean;
  /** Load the image eagerly (LCP vehicle only). */
  eager?: boolean;
}

/**
 * One vehicle's layers in the shared showroom: wall title + vehicle image.
 * No stacking context of its own, so its layers interleave with the shared platform.
 */
export default function VehicleScene({ vehicle, index, entrance = false, eager = false }: VehicleSceneProps) {
  const { heroImage } = vehicle;
  const style = {
    "--img-ratio": heroImage.height / heroImage.width,
    "--ground": heroImage.groundLine ?? DEFAULT_GROUND_LINE,
  } as CSSProperties;

  return (
    <div
      className={index === 0 ? styles.scene : `${styles.scene} ${styles.later}`}
      style={style}
      data-scene={index}
      data-vehicle={vehicle.id}
    >
      <WallTitle vehicle={vehicle} entrance={entrance} />
      <HeroCar image={heroImage} entrance={entrance} eager={eager} />
    </div>
  );
}
