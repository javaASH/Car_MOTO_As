import styles from "./ScrollIndicator.module.css";

interface ScrollIndicatorProps {
  label?: string;
}

/**
 * Decorative scroll cue. Hidden from assistive tech because there is no
 * content below the hero yet; turn it into a link to the next section once one exists.
 */
export default function ScrollIndicator({ label = "Scroll" }: ScrollIndicatorProps) {
  return (
    <div className={styles.indicator} aria-hidden="true">
      <span className={styles.label}>{label}</span>
      <span className={styles.rail}>
        <span className={styles.thumb} />
      </span>
    </div>
  );
}
