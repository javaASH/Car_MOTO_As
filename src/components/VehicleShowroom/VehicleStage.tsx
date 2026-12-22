import type { Vehicle } from "@/types/vehicle";
import ExhibitionPlatform from "@/components/ExhibitionPlatform/ExhibitionPlatform";
import VehicleScene from "./VehicleScene";
import styles from "./VehicleStage.module.css";

interface VehicleStageProps {
  vehicles: readonly Vehicle[];
  className?: string;
  /** First vehicle plays the entrance animation and loads eagerly (hero only). */
  featured?: boolean;
}

/** The exhibition space: architecture and plinth are shared, each vehicle is a scene on top. */
export default function VehicleStage({ vehicles, className, featured = false }: VehicleStageProps) {
  return (
    <div className={className ? `${styles.stage} ${className}` : styles.stage}>
      <div className={styles.architecture} aria-hidden="true" data-layer="architecture" />
      <ExhibitionPlatform />
      {vehicles.map((vehicle, index) => (
        <VehicleScene
          key={vehicle.id}
          vehicle={vehicle}
          index={index}
          entrance={featured && index === 0}
          eager={featured && index === 0}
        />
      ))}
    </div>
  );
}
