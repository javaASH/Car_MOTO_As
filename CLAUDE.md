@AGENTS.md

# MOTION / MOTOR — project brief

Premium cinematic automotive showroom website ("Dark Cinematic Luxury"). Built in phases; **stop after each phase and wait for approval**.

## Stack
- Next.js 16.5 App Router, React 19, TypeScript, CSS Modules + `src/app/globals.css`. Deps: gsap 3.15 (ScrollTrigger).
- `next.config.ts`: `cacheComponents`, `partialPrefetching` (don't change).
- Next 16: `next/image` uses `preload` (not deprecated `priority`); SVGs auto-unoptimized.
- Fonts via `next/font/google`: Archivo (display, `wdth` axis), Geist, Geist Mono.
- Commands: `npm run build`, `npm run lint` (both must pass).

## Design tokens (globals.css)
Obsidian #090A0B, Carbon #141619, Graphite #22262A, Silver #B8BDC3, Pearl #F1F0EC, Gold #C5A46D.
Z-layer tokens: `--z-architecture 1, --z-wall-title 2, --z-platform 3, --z-vehicle 4, --z-floor-fx 5, --z-foreground 6`.

## Structure
- `src/types/vehicle.ts` — `Vehicle`, `VehicleImage` (has optional `groundLine` = tyre contact as fraction of image height), `DataStatus`.
- `src/data/vehicles.ts` — 3 vehicles (Porsche 911 GT3, BMW M4 Competition, Mercedes-AMG GT); specs `specStatus: "unverified"`; all use placeholder image. `featuredVehicleIndex = 0`.
- `src/data/navigation.ts` — nav items (hash anchors, sections not built yet), brand name.
- `src/app/page.tsx` — Navbar + HeroSection(vehicles) + VehicleSequence(vehicles).
- Components (`src/components/<Name>/<Name>.tsx + .module.css`):
  - Navbar (server) → SoundToggle (client, UI-only, no audio), MenuToggle (client, full-screen overlay).
  - HeroSection — layout; wraps in VehicleShowroom; renders VehicleStage(all vehicles) + stacked `[data-meta]` VehicleMetadata.
  - VehicleShowroom/ — `VehicleShowroom.tsx` (only new client comp; pin root, calls `src/hooks/useShowroomAnimation.ts`), `VehicleStage` (coordinate system CSS vars on `.stage`, container-type: size: `--img-w`, `--car-x` 47cqw, `--ground-y`; architecture + shared platform), `VehicleScene` (`[data-scene]`, per-vehicle `--img-ratio/--ground/--img-h`, WallTitle + HeroCar), `VehicleSequence` (fallback panels for vehicles 2..N, shown only on mobile/reduced-motion).
  - WallTitle — big faint brand/model text behind car, size scales with model length.
  - ExhibitionPlatform — CSS 3D plinth (deck under car) + floor effects.
  - HeroCar — vehicle image + "Temporary render" note when `isPlaceholder`; props `entrance`, `eager` (first vehicle only).
  - VehicleMetadata (name, tagline, spec dl, "Indicative figures"), CollectionCounter (all numbers stacked: `[data-counter-item]`, `[data-counter-bar]`), ScrollIndicator (decorative).
- Animation: `useShowroomAnimation` — `gsap.matchMedia` cinematic query `(min-width:768px) and (prefers-reduced-motion:no-preference)`; ONE scrubbed master timeline pinned on the hero; data-driven loop over scenes (car exits right, next enters left; title/meta/counter hand over); `tl.set(...,0)` opening states (needed: invalidateOnRefresh bug otherwise hides title 0). Units: hold 1, transition 2.5, hold 1, final 2.5; scroll = units × vh × 0.42 (0.3 ≤1023px). Navbar is `position: fixed` in cinematic mode.
- Later scenes/meta/counter are hidden via CSS until GSAP shows them; in fallback they're `display:none` and VehicleSequence shows them. CSS entrance animations (`.entrance`) only on vehicle 1; WallTitle uses `backwards` fill so GSAP can control opacity.

## Status
- Phase 1, 1.1 and Phase 2 (scroll-driven horizontal showroom, mobile/reduced-motion fallback) done.
- Placeholder car: `public/vehicles/placeholder-coupe.svg` (1600×600, groundLine 532/600). Final asset needed: transparent WebP 3200×1400, side/low ¾ view, at `public/vehicles/<id>/hero.webp`; then set `isPlaceholder: false` and its `groundLine`.
- Not pushed yet. Remote: `origin` https://github.com/javaASH/Car_MOTO_As.git. First commit `a838133` still contains the real email (user was asked whether to rewrite it before pushing; undecided).
- Future phases (not started): Phase 3 Three.js/3D inspection, hotspots, configurator, Phase 6 engine audio.

## Rules
- Git author: Ashish Kumar, email `344100606+javaASH@users.noreply.github.com` (set in local git config). **Never** add Co-Authored-By. Commit/push only when asked.
- Verify UI via Edge DevTools Protocol (Node script: launch `msedge --headless=new --remote-debugging-port`, `Emulation.setDeviceMetricsOverride`, `window.scrollTo`, `Page.captureScreenshot`). Iframe/`--screenshot` captures freeze rAF/animations — don't trust them for GSAP.
- User prefers very short answers.
