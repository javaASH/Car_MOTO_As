"use client";

import { useInspector } from "./InspectorProvider";
import { useShowroom } from "./showroomStore";
import styles from "./InspectButton.module.css";

interface InspectButtonProps {
  vehicleId: string;
  label: string;
}

/** Opens 3D inspection for a vehicle; starts loading the viewer code on hover or focus. */
export default function InspectButton({ vehicleId, label }: InspectButtonProps) {
  const { open, preload, pending } = useInspector();
  const mounted = useShowroom((s) => s.mounted);
  const ready = useShowroom((s) => vehicleId in s.ready);
  const failed = useShowroom((s) => vehicleId in s.failed);
  const loading = pending || (mounted && !ready && !failed);

  return (
    <button
      type="button"
      className={styles.button}
      onPointerEnter={mounted ? undefined : preload}
      onFocus={mounted ? undefined : preload}
      onClick={() => open(vehicleId)}
      disabled={loading}
      aria-label={`Inspect the ${label} in 3D`}
    >
      <span className={styles.icon} aria-hidden="true" />
      {loading ? "Loading 3D…" : "Inspect in 3D"}
    </button>
  );
}
