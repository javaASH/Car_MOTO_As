@AGENTS.md

# MOTION / MOTOR — project brief

Premium cinematic automotive showroom website ("Dark Cinematic Luxury"). Built in phases; **stop after each phase and wait for approval**.

## Stack
- Next.js 16.5 App Router, React 19, TypeScript, CSS Modules + `src/app/globals.css`. Deps: gsap 3.15 (ScrollTrigger), three 0.188, @react-three/fiber 9, @react-three/drei 10.
- `next.config.ts`: `cacheComponents`, `partialPrefetching` (don't change).
- Next 16: `next/image` uses `preload` (not deprecated `priority`); SVGs auto-unoptimized.
- Fonts via `next/font/google`: Archivo (display, `wdth` axis), Geist, Geist Mono.
- Commands: `npm run build`, `npm run lint` (both must pass).

## Design tokens (globals.css)
Obsidian #090A0B, Carbon #141619, Graphite #22262A, Silver #B8BDC3, Pearl #F1F0EC, Gold #C5A46D.
Z-layer tokens: `--z-architecture 1, --z-wall-title 2, --z-platform 3, --z-vehicle 4, --z-floor-fx 5, --z-foreground 6`.

## Structure
- **Vehicle data (Phase 5.2, universal architecture)** — source of truth:
  - `src/data/definitions/<id>.ts` — ONE `VehicleDefinition` per vehicle (`types/vehicle.ts`): `id` (kebab, = asset folder), `status` published|draft, `identity`, `specs` (`status` unverified), `colors`, `media.hero` (placeholder SVG via `data/placeholders.ts`; gallery optional), `model3D` (`types/vehicleModel.ts`: `src` defaults to `/models/<id>/model.glb`, rotationY/scale/camera default 0/1/{38,76}, exposure/spotlight, `wheels` selector, `components: ComponentEntry[]`, limitations).
  - `src/data/componentCatalogue.ts` — `COMPONENT_CATALOGUE` (`as const`; `ComponentKey = keyof`): label, group, `priority` (mesh ownership; higher wins, tie → later entry), `displayOrder` (carousel), description, focus defaults. Entries override per field; `hidden` claims meshes but is never offered/clickable. A component is offered only if it owns ≥1 mesh (`prepareVehicle`: `owned` for picking, `meshes` = all matched for framing). New category = one catalogue entry.
  - `src/data/registry.ts` — `allVehicles`, `getVehicle`, `getPublished({brand,category})`, `capabilitiesOf` (derived). `src/data/showroom.ts` — curated homepage order (`homepageShowroom.vehicles`); registering ≠ on homepage.
  - `src/data/validateVehicles.ts` — runs at module load (throws → build fails): ids, duplicates, catalogue keys, selectors, values, showroom refs. `src/data/assetFiles.ts` (server, called in pages): model + image files exist. Unmatched selectors: dev `console.warn` in `prepareVehicle`.
  - `src/data/resolveModel.ts` — `resolveModel3D` (catalogue defaults → `VehicleModelConfig`), `modelSrc`.
  - Compatibility adapters (keep until consumers move): `src/data/vehicles.ts` (`vehicles` = showroom order as flat legacy `Vehicle`, `toLegacyVehicle`, `getVehicleById`), `src/data/vehicleModels.ts` (`vehicleModels`, `getVehicleModel` → resolved config). `VehicleComponentKey` = alias of `ComponentKey`.
  - Add a vehicle: definition file → import in `registry.ts` → GLB at `public/models/<id>/model.glb` → (optional) list in `showroom.ts`.
- **Collection (Phase 5.4)** — all from the registry (`getPublished`), no separate lists:
  - `/collection` (`app/collection/page.tsx`, static): intro + `CollectionBrowser` (client; search `q`, `brand`, `class` in URL — search replaces, filters push; server fallback = same view, inert). `VehicleCard` (data-only, server/client).
  - `/collection/[id]` (`app/collection/[id]/page.tsx`): `generateStaticParams` = published ids; `instant = false` (params read at top → unknown/draft ids are a real 404 via `notFound()`); `generateMetadata` (title, factual description, canonical, OG image only for non-placeholder photos). Sections from `components/VehicleDetail` render only when data exists: hero, intro, gallery, specs, colours, 3D (existing `InspectorProvider` + `InspectButton`, model loads only on open), related.
  - `data/collection.ts`: `toVehicleSummary` (no 3D data), `primaryImage`, `galleryGroups`, `relatedVehicles` (`related` ids, then brand, then class), `specItems`, `metaDescription`. `data/segments.ts`: controlled `identity.segment` (filter key; `category` stays free text). Optional `identity.description`, `related`.
  - `VehicleGallery` (client; non-empty categories, lazy thumbs) + lazy `ImageViewer` (dialog, Esc/arrows/swipe, focus trap + restore, scroll lock). No vehicle has gallery photos yet → section hidden.
  - Inspector configs are passed from the server (`InspectorProvider models`), so the lazy inspector chunk no longer imports the registry. `data/assetFiles.ts` (was `modelFiles.ts`): build fails on missing model or image files. `app/not-found.tsx`. Navbar `solid` variant for content pages; Collection nav item → `/collection`.
- `src/data/navigation.ts` — nav items (Collection → `/collection`; others still hash anchors), brand name.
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
- **3D (Phase 3)** `src/components/Vehicle3D/`:
  - `Showroom/Showroom3D` (hero layer, z-vehicle; mounts only on the cinematic query + WebGL) → `ShowroomCanvas` (ONE canvas, alpha). **GSAP still animates the 2D figures; each 3D car copies its figure's x/visibility every frame** (`ShowroomVehicle`), so no GSAP/R3F ownership conflict. 2D image hidden via `[data-model-ready]`. Only a window of vehicles is mounted (see Phase 5.3 below); frameloop paused off-screen.
  - `ShowroomRig` = sole camera owner (drei CameraControls). Showroom pose fixed; lens shift (`setViewOffset`) maps the car's ground point onto the 2D ground line; scale from figure width (`SILHOUETTE`, `REFERENCE_LENGTH` in `showroomContext.ts`).
  - In-place inspection: `showroomStore.ts` (enter/focus/exit; locks scroll + `html[data-inspecting]` fades editorial UI). Click real mesh → `prepared.componentOf` → focus; `Camera/framing.ts` computes poses; `Inspection/InspectionLighting` (spotlight + studio dim, **materials never modified**); `Inspection/InspectionPanel` UI. Esc = back/exit.
  - `Models/prepareVehicle.ts` (grounding, wheel pivots, components), `Models/VehicleModel.tsx` (renders one vehicle through the cache: `use(load)`, own clone via `instantiate`, prepare, `acquire` while mounted, low-power glass via per-instance cloned materials).
  - **Model lifecycle (Phase 5.3)** `Models/modelCache.ts` — the ONLY model cache (replaces drei `useGLTF`; three's GLTFLoader + meshopt, no Draco/CDN). Per URL: loading → loaded/error → refs (acquire/release, idempotent) → released (LRU, `maxInactive` 3, `graceMs` 10 s) → evicted (disposes the entry's geometry/materials/textures/ImageBitmaps). Original scene never mounted or mutated; viewers get `instantiate()` clones (SkeletonUtils if skinned) sharing GPU resources. `settled(url)` never rejects. Dev: `window.__modelCache` (snapshot/events/configure). `Models/ModelGate.tsx`: suspends on `settled`, reports failure via `onError` instead of throwing (R3F reports caught errors as uncaught).
  - Homepage window: `ShowroomCanvas` mounts only visible vehicles ±1 (`VisibleRange` reads proxy visibility; frozen while inspecting); neighbours mount after the visible ones are ready. Failed model → 2D stays, `showroom.failed[id]`, inspect opens the overlay (error + Retry); homepage recovers when the model loads. `showroom.unready(id)` on unmount. Arrival intro plays once per canvas (`runtime.intro.played`).
  - Overlay keeps ONE canvas across vehicle switches (boundary keyed by retry attempt, reset by url). `Lighting/ContactShadows.tsx` = drei's ContactShadows + disposal on unmount (drei's leaks 2 render targets + geometry per remount).
  - Mobile / reduced motion / no WebGL: 2D images + full-screen overlay `VehicleInspector` (opened via InspectorProvider).
- Models: originals in `assets-source/models/<id>/` (gitignored, never edited, NOTES.md each); production GLBs in `public/models/<id>/model.glb` (only these belong in `public/`); tools `assets-source/tools/prepare-model.mjs` (+ `bmw-2024-prep.mjs`).
- Later scenes/meta/counter are hidden via CSS until GSAP shows them; in fallback they're `display:none` and VehicleSequence shows them. CSS entrance animations (`.entrance`) only on vehicle 1; WallTitle uses `backwards` fill so GSAP can control opacity.

## Status
- Phase 1, 1.1, Phase 2, Phase 3, Phase 4/4.1.1 (lighting, full-screen inspection, component spotlight), Phase 5.2 (universal vehicle data: definitions, catalogue, registry, curated showroom, validation), Phase 5.3 (model lifecycle: single ref-counted LRU cache, per-viewer clones, windowed homepage loading, failure/retry), Phase 5.4 (collection `/collection`, vehicle pages `/collection/[id]`, gallery + viewer, filters) done.
- Models: Porsche GT3 RS 8.6 MB, BMW M4 (2024 GLB; variants pruned + materials restored by `assets-source/tools/bmw-2024-prep.mjs`) 6.1 MB, Mercedes Black Series 6.6 MB. Unused candidates kept in `assets-source/` (Porsche 2022, BMW 2025 FBX, old BMW FBX).
- Placeholder car: `public/vehicles/placeholder-coupe.svg` (1600×600, groundLine 532/600). Final asset needed: transparent WebP 3200×1400, side/low ¾ view, at `public/vehicles/<id>/hero.webp`; then set `isPlaceholder: false` and its `groundLine`.
- Pushed to `origin/main` (https://github.com/javaASH/Car_MOTO_As.git); `main` tracks `origin/main`. First commit `a838133` contains the user's real email (already public).
- Future phases: Phase 4 component animations (only the BMW has separate doors/bonnet/boot lid; Porsche/Mercedes don't), configurator, Phase 6 engine audio.

## Rules
- Git author: Ashish Kumar, email `344100606+javaASH@users.noreply.github.com` (set in local git config). **Never** add Co-Authored-By. Commit/push only when asked.
- Verify UI via Edge DevTools Protocol (Node script: launch `msedge --headless=new --remote-debugging-port`, `Emulation.setDeviceMetricsOverride`, `window.scrollTo`, `Page.captureScreenshot`). Iframe/`--screenshot` captures freeze rAF/animations — don't trust them for GSAP.
- User prefers very short answers.
- User runs `next dev` on port 3000 — test against it, don't start a second dev server. Headless WebGL tests need `--use-angle=swiftshader --enable-unsafe-swiftshader` (slow: allow long waits).
