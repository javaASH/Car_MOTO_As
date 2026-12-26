"use client";

import { createContext, use, useCallback, useMemo, useState, useTransition, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { Vehicle } from "@/types/vehicle";
import type { VehicleModelConfig } from "@/types/vehicleModel";
import { showroom } from "./showroomStore";

// Three.js and the models load only when a visitor opens the 3D view (or shows intent to).
const loadInspector = () => import("./VehicleInspector");
const VehicleInspector = dynamic(loadInspector, { ssr: false });

interface InspectorContextValue {
  open: (vehicleId: string) => void;
  preload: () => void;
  pending: boolean;
}

const InspectorContext = createContext<InspectorContextValue | null>(null);

export function useInspector() {
  const value = use(InspectorContext);
  if (!value) throw new Error("useInspector must be used inside <InspectorProvider>");
  return value;
}

interface InspectorProviderProps {
  vehicles: readonly Vehicle[];
  /** Resolved 3D configs for these vehicles, passed from the server: only what this page offers. */
  models: Readonly<Record<string, VehicleModelConfig>>;
  children: ReactNode;
}

export default function InspectorProvider({ vehicles, models, children }: InspectorProviderProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Desktop: inspect in place inside the homepage showroom. Elsewhere — or if the showroom could
  // not load this model — the full-screen viewer (which explains failures and offers a retry).
  const open = useCallback((vehicleId: string) => {
    const s = showroom.get();
    if (s.mounted && !(vehicleId in s.failed)) {
      showroom.enter(vehicleId);
      return;
    }
    startTransition(() => setOpenId(vehicleId));
  }, []);
  const preload = useCallback(() => void loadInspector(), []);
  const close = useCallback(() => setOpenId(null), []);
  const value = useMemo(() => ({ open, preload, pending }), [open, preload, pending]);

  return (
    <InspectorContext value={value}>
      {children}
      {openId && <VehicleInspector vehicles={vehicles} models={models} initialId={openId} onClose={close} />}
    </InspectorContext>
  );
}
