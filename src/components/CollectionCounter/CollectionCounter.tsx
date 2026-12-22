import styles from "./CollectionCounter.module.css";

interface CollectionCounterProps {
  /** 1-based position of the current vehicle. */
  current: number;
  total: number;
}

const pad = (value: number) => String(value).padStart(2, "0");

export default function CollectionCounter({ current, total }: CollectionCounterProps) {
  return (
    <div className={styles.counter}>
      <p className={styles.figures}>
        <span className="visually-hidden">
          Vehicle {current} of {total}
        </span>
        <span aria-hidden="true">
          <span className={styles.current}>{pad(current)}</span>
          <span className={styles.separator}>/</span>
          <span>{pad(total)}</span>
        </span>
      </p>
      <span className={styles.track} aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <span key={index} data-active={index + 1 === current} />
        ))}
      </span>
    </div>
  );
}
