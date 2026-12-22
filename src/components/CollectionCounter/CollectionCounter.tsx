import styles from "./CollectionCounter.module.css";

interface CollectionCounterProps {
  /** 1-based position of the current vehicle. */
  current: number;
  total: number;
}

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Every position is rendered, stacked in one slot; only `current` is visible by default.
 * The showroom timeline swaps them via [data-counter-item] / [data-counter-bar].
 */
export default function CollectionCounter({ current, total }: CollectionCounterProps) {
  const positions = Array.from({ length: total }, (_, index) => index + 1);

  return (
    <div className={styles.counter}>
      <p className={styles.figures}>
        <span className={styles.reel}>
          {positions.map((position) => (
            <span
              key={position}
              className={styles.item}
              data-counter-item={position}
              data-active={position === current}
            >
              <span className="visually-hidden">
                Vehicle {position} of {total}
              </span>
              <span className={styles.current} aria-hidden="true">
                {pad(position)}
              </span>
            </span>
          ))}
        </span>
        <span aria-hidden="true">
          <span className={styles.separator}>/</span>
          <span>{pad(total)}</span>
        </span>
      </p>
      <span className={styles.track} aria-hidden="true">
        {positions.map((position) => (
          <span key={position} data-counter-bar={position} data-active={position === current} />
        ))}
      </span>
    </div>
  );
}
