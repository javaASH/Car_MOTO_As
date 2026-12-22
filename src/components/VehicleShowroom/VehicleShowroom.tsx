"use client";

import { useRef, type ReactNode } from "react";
import { useShowroomAnimation } from "@/hooks/useShowroomAnimation";

interface VehicleShowroomProps {
  children: ReactNode;
  className?: string;
  labelledBy?: string;
}

/**
 * Client boundary for the scroll-driven exhibition. Children stay server-rendered;
 * this section is the pin target and the scope for every showroom animation.
 */
export default function VehicleShowroom({ children, className, labelledBy }: VehicleShowroomProps) {
  const rootRef = useRef<HTMLElement>(null);
  useShowroomAnimation(rootRef);

  return (
    <section ref={rootRef} className={className} aria-labelledby={labelledBy} data-showroom-root>
      {children}
    </section>
  );
}
