import Image from "next/image";
import type { VehicleImage } from "@/types/vehicle";
import styles from "./HeroCar.module.css";

interface HeroCarProps {
  image: VehicleImage;
  /** Play the arrival animation on page load. */
  entrance?: boolean;
  /** Load eagerly with high priority (LCP vehicle only). */
  eager?: boolean;
}

/** The vehicle render. Positioned by the showroom variables (--car-x, --ground-y, --img-w, --img-h). */
export default function HeroCar({ image, entrance = false, eager = false }: HeroCarProps) {
  return (
    <figure className={styles.vehicle} data-layer="vehicle">
      <Image
        className={entrance ? `${styles.car} ${styles.entrance}` : styles.car}
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes="(max-width: 767px) 100vw, 60vw"
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        preload={eager}
      />
      {image.isPlaceholder && (
        <figcaption className={styles.placeholderNote}>
          Temporary render — final asset pending
        </figcaption>
      )}
    </figure>
  );
}
