import Image from "next/image";
import type { VehicleImage } from "@/types/vehicle";
import styles from "./HeroCar.module.css";

interface HeroCarProps {
  image: VehicleImage;
}

/** The vehicle render. Positioned by the showroom variables set in HeroSection (--car-x, --ground-y, --img-w). */
export default function HeroCar({ image }: HeroCarProps) {
  return (
    <figure className={styles.vehicle} data-layer="vehicle">
      <Image
        className={styles.car}
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes="(max-width: 767px) 100vw, 60vw"
        loading="eager"
        fetchPriority="high"
        preload
      />
      {image.isPlaceholder && (
        <figcaption className={styles.placeholderNote}>
          Temporary render — final asset pending
        </figcaption>
      )}
    </figure>
  );
}
