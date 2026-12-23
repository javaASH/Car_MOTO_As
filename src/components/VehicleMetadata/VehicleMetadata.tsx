import type { Vehicle } from "@/types/vehicle";
import InspectButton from "@/components/Vehicle3D/InspectButton";
import styles from "./VehicleMetadata.module.css";

interface VehicleMetadataProps {
  vehicle: Pick<
    Vehicle,
    "id" | "brand" | "model" | "model3DPath" | "tagline" | "engine" | "horsepower" | "torque" | "acceleration" | "specStatus"
  >;
}

export default function VehicleMetadata({ vehicle }: VehicleMetadataProps) {
  const specs = [
    { label: "Power", value: `${vehicle.horsepower} PS` },
    { label: "Torque", value: `${vehicle.torque} Nm` },
    { label: "0–100 km/h", value: `${vehicle.acceleration} s` },
    { label: "Engine", value: vehicle.engine, wide: true },
  ];

  return (
    <div className={styles.meta}>
      <div className={styles.identity}>
        <h2 className={styles.name}>
          <span className={styles.brand}>{vehicle.brand}</span>{" "}
          <span className={styles.model}>{vehicle.model}</span>
        </h2>
        <p className={styles.tagline}>{vehicle.tagline}</p>
      </div>

      <div className={styles.specBlock}>
        <dl className={styles.specs}>
          {specs.map((spec) => (
            <div key={spec.label} className={spec.wide ? styles.wide : undefined}>
              <dt>{spec.label}</dt>
              <dd>{spec.value}</dd>
            </div>
          ))}
        </dl>
        {vehicle.specStatus !== "verified" && (
          <p className={styles.note}>Indicative figures</p>
        )}
      </div>

      {vehicle.model3DPath && (
        <div className={styles.inspect}>
          <InspectButton vehicleId={vehicle.id} label={`${vehicle.brand} ${vehicle.model}`} />
        </div>
      )}
    </div>
  );
}
