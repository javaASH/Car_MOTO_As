import Image from "next/image";
import type { VehicleImage } from "@/types/vehicle";
import styles from "./HeroCar.module.css";

interface HeroCarProps {
  image: VehicleImage;
}

export default function HeroCar({ image }: HeroCarProps) {
  return (
    <figure className={styles.stage}>
      <span className={styles.floor} aria-hidden="true" />
      <Image
        className={styles.car}
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes="(max-width: 767px) 100vw, 86vw"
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
