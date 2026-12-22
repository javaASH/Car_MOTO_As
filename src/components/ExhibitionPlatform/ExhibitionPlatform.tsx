import styles from "./ExhibitionPlatform.module.css";

/**
 * Architectural plinth the vehicle stands on, built as a real CSS 3D box
 * (top surface + front face) seen from slightly above.
 *
 * The plinth sits just beneath the vehicle in the stack so the tyres rest on
 * its top surface; floor light spill and the plinth's own floor shadow render
 * in front as the floor-effects layer.
 * Positioned by the showroom variables set in HeroSection (--car-x, --ground-y, --img-w).
 */
export default function ExhibitionPlatform() {
  return (
    <>
      <div className={styles.platform} aria-hidden="true" data-layer="platform">
        <div className={styles.box}>
          <div className={styles.top} />
          <div className={styles.front} />
        </div>
      </div>
      <div className={styles.floorEffects} aria-hidden="true" data-layer="floor-fx" />
    </>
  );
}
