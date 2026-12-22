"use client";

import { useState } from "react";
import styles from "./SoundToggle.module.css";


export default function SoundToggle() {
  const [enabled, setEnabled] = useState(false);
  const label = enabled ? "Sound on" : "Sound off";

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-pressed={enabled}
      onClick={() => setEnabled((value) => !value)}
      data-enabled={enabled}
    >
      <span className={styles.bars} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </span>
      <span className={styles.label}>
        <span className="visually-hidden">Ambient sound: </span>
        {label}
      </span>
    </button>
  );
}
