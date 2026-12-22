import styles from "./ExhibitionPlatform.module.css";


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
