"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { CINEMATIC_QUERY } from "@/hooks/useShowroomAnimation";
import type { ShowroomVehicleInput } from "./ShowroomCanvas";
import styles from "./Showroom3D.module.css";

const ShowroomCanvas = dynamic(() => import("./ShowroomCanvas"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

let webgl: boolean | null = null;
const subscribeMedia = (cb: () => void) => {
  const mq = window.matchMedia(CINEMATIC_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
/** The 3D showroom runs where the pinned cinematic sequence runs, and only with WebGL. */
const getEnabled = () => {
  if (!window.matchMedia(CINEMATIC_QUERY).matches) return false;
  webgl ??= hasWebGL();
  return webgl;
};
const getLowPower = () => window.matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;

/**
 * Layer above the 2D stage that hosts the WebGL showroom. Server render and non-cinematic
 * devices get nothing here, so the 2D images and the vertical fallback stay exactly as before.
 */
export default function Showroom3D({ vehicles }: { vehicles: readonly ShowroomVehicleInput[] }) {
  const enabled = useSyncExternalStore(subscribeMedia, getEnabled, () => false);
  const lowPower = useSyncExternalStore(subscribeMedia, getLowPower, () => false);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const ref = useCallback((el: HTMLDivElement | null) => setRoot(el?.closest<HTMLElement>("[data-showroom-root]") ?? null), []);

  return (
    <div ref={ref} className={styles.layer} data-showroom-3d>
      {enabled && root && vehicles.length > 0 && (
        <ShowroomCanvas vehicles={vehicles} root={root} reducedMotion={false} lowPower={lowPower} />
      )}
    </div>
  );
}
