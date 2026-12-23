"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Pinned cinematic sequence only where it reads well; elsewhere the CSS fallback shows a vertical sequence. */
export const CINEMATIC_QUERY =
  "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
const COMPACT_QUERY = "(max-width: 1023px)";

/* Timeline units. Scroll distance = units × viewport height × SCROLL_PER_UNIT. */
const OPENING_HOLD = 1;
const TRANSITION = 2.5;
const HOLD = 1;
const FINAL_HOLD = 2.5;
const SCROLL_PER_UNIT = { desktop: 0.42, compact: 0.3 };

const ACTIVE_BAR = { width: 36, backgroundColor: "#F1F0EC" };
const IDLE_BAR = { width: 18, backgroundColor: "rgba(184, 189, 195, 0.32)" };

const all = <T extends Element = HTMLElement>(root: Element, selector: string) =>
  Array.from(root.querySelectorAll<T & HTMLElement>(selector));

/**
 * One scroll-scrubbed master timeline for the showroom: each vehicle exits right while the
 * next enters from the left, with wall title, metadata and counter handing over in step.
 * Everything is derived from the rendered scenes, so adding vehicles needs no new animation code.
 */
export function useShowroomAnimation(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia(root);

    mm.add({ cinematic: CINEMATIC_QUERY, compact: COMPACT_QUERY }, (context) => {
      const { cinematic, compact } = context.conditions as Record<string, boolean>;
      if (!cinematic) return;

      const scenes = all(root, "[data-scene]");
      const cars = scenes.map((s) => s.querySelector<HTMLElement>('[data-layer="vehicle"]'));
      const titles = scenes.map((s) => s.querySelector<HTMLElement>('[data-layer="wall-title"]'));
      const metas = all(root, "[data-meta]");
      const counters = all(root, "[data-counter-item]");
      const bars = all(root, "[data-counter-bar]");
      const count = scenes.length;

      if (count < 2 || cars.some((c) => !c) || titles.some((t) => !t)) return;

      // Resting (untransformed) left edge of a vehicle relative to the viewport.
      const restLeft = (car: HTMLElement) =>
        (car.offsetParent as HTMLElement).getBoundingClientRect().left + car.offsetLeft;
      const viewportWidth = () => document.documentElement.clientWidth;
      const exitX = (car: HTMLElement) => viewportWidth() - restLeft(car) + 24;
      const entryX = (car: HTMLElement) => -(restLeft(car) + car.offsetWidth) - 24;

      // Wheels roll without slipping: rotation (deg) = distance / circumference × 360.
      const wheels = cars.map((c) => all(c as HTMLElement, "[data-wheel]"));
      const spin = (i: number, dx: number) => {
        const d = wheels[i][0]?.offsetWidth;
        return d ? (dx / (Math.PI * d)) * 360 : 0;
      };

      const unit = compact ? SCROLL_PER_UNIT.compact : SCROLL_PER_UNIT.desktop;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          pin: true,
          start: "top top",
          end: () => `+=${window.innerHeight * tl.duration() * unit}`,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Explicit opening state at time 0: keeps rewinds deterministic after refresh/invalidation.
      scenes.forEach((_, i) => {
        const first = i === 0;
        tl.set(cars[i], { autoAlpha: first ? 1 : 0, ...(first ? { x: 0 } : {}) }, 0);
        tl.set(titles[i], { autoAlpha: first ? 1 : 0, xPercent: first ? 0 : -5 }, 0);
        if (metas[i]) tl.set(metas[i], { autoAlpha: first ? 1 : 0, y: first ? 0 : 14 }, 0);
        if (counters[i]) tl.set(counters[i], { autoAlpha: first ? 1 : 0, yPercent: first ? 0 : 100 }, 0);
        if (bars[i]) tl.set(bars[i], first ? ACTIVE_BAR : IDLE_BAR, 0);
        if (wheels[i].length) tl.set(wheels[i], { rotation: 0 }, 0);
      });

      tl.addLabel("vehicle-0", 0);

      for (let i = 0; i < count - 1; i++) {
        const start = OPENING_HOLD + i * (TRANSITION + HOLD);
        const at = (offset: number) => start + offset;
        const outCar = cars[i] as HTMLElement;
        const inCar = cars[i + 1] as HTMLElement;
        const out = { immediateRender: false };

        tl.addLabel(`transition-${i}`, start);

        // Outgoing vehicle travels right and fades only at the very edge.
        tl.fromTo(outCar, { x: 0 }, { x: () => exitX(outCar), duration: 1.6, ease: "power2.in", ...out }, at(0));
        if (wheels[i].length) tl.fromTo(wheels[i], { rotation: 0 }, { rotation: () => spin(i, exitX(outCar)), duration: 1.6, ease: "power2.in", ...out }, at(0));
        tl.fromTo(outCar, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.35, ...out }, at(1.25));
        tl.fromTo(titles[i], { autoAlpha: 1, xPercent: 0 }, { autoAlpha: 0, xPercent: 5, duration: 0.8, ease: "power1.in", ...out }, at(0.2));
        if (metas[i]) tl.fromTo(metas[i], { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -14, duration: 0.5, ...out }, at(0.1));
        if (counters[i]) tl.fromTo(counters[i], { autoAlpha: 1, yPercent: 0 }, { autoAlpha: 0, yPercent: -100, duration: 0.45, ...out }, at(1.1));
        if (bars[i]) tl.fromTo(bars[i], ACTIVE_BAR, { ...IDLE_BAR, duration: 0.45, ...out }, at(1.2));

        // Incoming vehicle arrives from the left and settles on the plinth.
        tl.fromTo(inCar, { x: () => entryX(inCar) }, { x: 0, duration: 1.6, ease: "power2.out" }, at(0.9));
        if (wheels[i + 1].length) tl.fromTo(wheels[i + 1], { rotation: () => spin(i + 1, entryX(inCar)) }, { rotation: 0, duration: 1.6, ease: "power2.out" }, at(0.9));
        tl.fromTo(inCar, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, at(0.9));
        if (counters[i + 1]) tl.fromTo(counters[i + 1], { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.45 }, at(1.3));
        if (bars[i + 1]) tl.fromTo(bars[i + 1], IDLE_BAR, { ...ACTIVE_BAR, duration: 0.45, ...out }, at(1.2));
        tl.fromTo(titles[i + 1], { autoAlpha: 0, xPercent: -5 }, { autoAlpha: 1, xPercent: 0, duration: 0.9, ease: "power2.out" }, at(1.4));
        if (metas[i + 1]) tl.fromTo(metas[i + 1], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, at(1.7));

        tl.addLabel(`vehicle-${i + 1}`, start + TRANSITION);
      }

      // Final display: keep the last vehicle on the plinth before the pin releases.
      const lastEnd = OPENING_HOLD + (count - 1) * (TRANSITION + HOLD) - HOLD;
      tl.to({}, { duration: FINAL_HOLD }, lastEnd);
    });

    // Web fonts change text metrics; re-measure once they are in.
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      mm.revert();
    };
  }, [rootRef]);
}
