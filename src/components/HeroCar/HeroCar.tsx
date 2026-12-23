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
  const wheels = image.wheels;
  return (
    <figure className={styles.vehicle} data-layer="vehicle">
      <div className={entrance ? `${styles.body} ${styles.entrance}` : styles.body}>
        <Image
          className={styles.car}
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(max-width: 767px) 100vw, 60vw"
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          preload={eager}
        />
        {wheels?.centers.map(([x, y], i) => (
          <Image
            key={i}
            className={styles.wheel}
            data-wheel=""
            src={wheels.src}
            alt=""
            width={184}
            height={184}
            loading={eager ? "eager" : "lazy"}
            style={{
              width: `${wheels.diameter * 100}%`,
              left: `${(x - wheels.diameter / 2) * 100}%`,
              top: `calc(${y * 100}% - ${wheels.diameter * 50} * var(--img-w) / 100)`,
            }}
          />
        ))}
      </div>
      {image.isPlaceholder && (
        <figcaption className={styles.placeholderNote}>
          Temporary render — final asset pending
        </figcaption>
      )}
    </figure>
  );
}
