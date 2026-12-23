"use client";

import { useSyncExternalStore } from "react";
import type { VehicleComponentKey } from "@/types/vehicleModel";

export interface ComponentSummary {
  key: VehicleComponentKey;
  label: string;
  description?: string;
}

export interface ShowroomState {
  /** The homepage 3D showroom canvas is mounted (desktop, motion allowed, WebGL available). */
  mounted: boolean;
  /** Vehicles whose 3D model is ready in the showroom, with their selectable components. */
  ready: Readonly<Record<string, readonly ComponentSummary[]>>;
  /** Vehicle currently being inspected in place, or null in the scroll presentation. */
  inspecting: string | null;
  focus: VehicleComponentKey | null;
  /** Incremented to ask the camera to return to the vehicle overview. */
  resetToken: number;
}

let state: ShowroomState = { mounted: false, ready: {}, inspecting: null, focus: null, resetToken: 0 };
const listeners = new Set<() => void>();

const set = (patch: Partial<ShowroomState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

/** Scrolling is frozen while inspecting so the pinned timeline cannot switch vehicles mid-inspection. */
const lockScroll = (lock: boolean) => {
  document.documentElement.style.overflow = lock ? "hidden" : "";
};
/** Drives the CSS that fades the editorial layer out during inspection. */
const markInspecting = (on: boolean) => document.documentElement.toggleAttribute("data-inspecting", on);

export const showroom = {
  get: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  setMounted(mounted: boolean) {
    if (!mounted && state.inspecting) {
      markInspecting(false);
      lockScroll(false);
    }
    set(mounted ? { mounted } : { mounted, ready: {}, inspecting: null, focus: null });
  },
  setReady(vehicleId: string, components: readonly ComponentSummary[]) {
    set({ ready: { ...state.ready, [vehicleId]: components } });
  },
  canInspect: (vehicleId: string) => state.mounted && vehicleId in state.ready,
  enter(vehicleId: string) {
    if (!showroom.canInspect(vehicleId) || state.inspecting) return;
    lockScroll(true);
    markInspecting(true);
    set({ inspecting: vehicleId, focus: null });
  },
  focus(key: VehicleComponentKey | null) {
    if (state.inspecting) set({ focus: key, ...(key ? {} : { resetToken: state.resetToken + 1 }) });
  },
  exit() {
    if (!state.inspecting) return;
    markInspecting(false); // the page fades back in while the camera returns
    set({ inspecting: null, focus: null, resetToken: state.resetToken + 1 });
  },
  /** Called by the camera once it is back in the presentation pose. */
  released() {
    if (!state.inspecting) lockScroll(false);
  },
};

export function useShowroom<T>(select: (s: ShowroomState) => T): T {
  return useSyncExternalStore(showroom.subscribe, () => select(state), () => select(state));
}
