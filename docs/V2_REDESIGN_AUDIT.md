# V2 Story-First Redesign Audit

Audit date: 2026-12-19

## Starting flow and active implementation

- `/` is `src/app/page.tsx` → `GaziExperience` → dynamically loaded `GaziGame` in `src/features/gazi-museum/`. The legacy Canvas implementation is not used by `/`; `/klasik` remains its separate route, and `/dedektif` is also separate.
- The start screen is `components/TitleScreen.tsx`; its styles belong to `gazi-museum/gazi-museum.css`. The component previously had GSAP selectors for its content but the stylesheet had no `.gazi-intro*` rules, so its layout was effectively unstyled. GSAP set all `.gazi-intro-anim` elements to opacity 0, including the CTA, and only revealed the CTA late in the sequence. That made the most important action easy to miss and dependent on animation completion.
- Starting previously called `handleStart` directly and moved from title to the museum. There was no story prologue between the title and 3D exploration.
- Game-level navigation is in `GaziGame.tsx`: title/museum screen state, a panel stack, keyboard Escape handling and local-storage persistence via `useGaziProgress`.

## Guidance and story flow

- The current world guidance is `InteractionSystem`, driven by the active stop derived in `missions/progress.ts` and passed to the minimap. It previously showed three floating chevrons plus a dotted floor trail and destination ring. This pass reduces it to one arrow and the destination ring; the minimap still shows the active target route plus completed evidence and artwork markers.
- Stop stations and artwork frames have their own small interaction markers. They are distinct from the single active route target. Occlusion and behind-camera behavior still need browser review in `InteractionSystem.updateGuidance`.
- The playable episode data now presents four ordered stops: 1926 founding, the 8 August 1927 building foundation, education in the completed building in 1930, and Resim-İş in 1932. The 1927–28 Ankara move and Pedagogy department remain as sourced context in the first stop. This covers only the roots period. Periods 1932–1982 and 1982–2026 are not playable and should not be represented as complete.
- Historical facts and museum collection records live in `data/episode.ts`, `data/sources.ts`, and `data/collection.ts`; sourced panels and the archive notebook are already present. `docs/HISTORICAL_RESEARCH.md` records source disagreements and explicitly labels the interior reconstruction as representative.
- The start action now enters a skippable, captioned prologue before 3D exploration. It uses a neutral digital narrator label and makes no claim to historical voice or audio.

## Artwork asset findings

- The active new-game collection is `src/features/gazi-museum/data/collection.ts`, not the legacy `src/features/museum/data/artworks.ts` manifest.
- `npm run verify-assets` found 20 manifest entries, all 20 files present under `public/collection/`, valid image signatures/dimensions, and matching aspect ratios. The extra 21st collection file is `tarihi-bina-fotografi.jpg`, now used on the title and prologue backgrounds.
- No missing artwork file is currently reproducible. The imagery failure reported in the brief is therefore not attributable to a current missing manifest file. At runtime, `MaterialsLibrary.loadArtworkImage` sets each artwork to pending, assigns a per-image failure handler, retains a visible canvas placeholder, and logs failure detail for diagnostics. It validates decoded natural dimensions/aspect and updates the texture; it does not explicitly inspect HTTP status or call `Image.decode()`.
- Frame meshes are registered with the material library for diagnostics. A full browser/WebGL and path-tracing pass is still needed to prove all 20 textures render under both renderers; asset verification alone does not prove visibility or occlusion.

## Files changed for this redesign pass

- `src/features/gazi-museum/components/TitleScreen.tsx` — simplified title hierarchy and permanently visible start CTA.
- `src/features/gazi-museum/components/GaziGame.tsx` — added the prologue transition and skippable narrative card.
- `src/features/gazi-museum/engine/InteractionSystem.ts` — reduced route guidance from multiple arrows and floor trail to one arrow and the destination ring.
- `src/features/gazi-museum/data/episode.ts` and `data/hotspots.ts` — aligned stop order, labels and historical copy with the 1926 / 1927 / 1930 / 1932 progression while preserving saved evidence IDs.
- `src/features/gazi-museum/components/StopPanel.tsx`, `types.ts`, and `engine/InteractionSystem.ts` — added a 1930 milestone illustration and aligned the 3D evidence station plaques with the revised route.
- `src/features/gazi-museum/missions/data.test.ts` and `missions/progress.test.ts` — updated episode assertions for the revised story order.
- `src/features/gazi-museum/gazi-museum.css` — added full-screen photographic title, responsive CTA, restrained overlays, reduced-motion behavior and prologue animation.
- `docs/V2_REDESIGN_AUDIT.md` — this audit and verification plan.
- `docs/screenshots/` — production browser screenshots of the desktop title and mobile title/prologue.

Existing user changes in the worktree were preserved.

## Test scenarios

1. Load `/` at desktop and mobile sizes; confirm the CTA is visible before any animation completes and remains keyboard reachable.
2. Use Tab, Enter and Space on the CTA; verify it enters the prologue.
3. Verify prologue captions appear and both `ATLA` and `KEŞFE BAŞLA` open the 3D chapter.
4. Check the first active target, map target and world guidance while approaching it; check no target remains after completion and the next target is selected.
5. Open and close a historical panel with its close button and Escape; verify player motion pauses while the panel is open.
6. Complete all four current root-period stops; verify their records and chapter-completion notebook, then refresh and confirm progress persistence.
7. Inspect all 20 artwork panels and rendered frames in real-time WebGL; repeat in path-tracing mode and confirm image identity/aspect ratio.
8. Emulate a failed artwork request; verify another image still loads and the failed frame retains its explicit placeholder.
9. Respect `prefers-reduced-motion`; verify title/prologue remain readable without motion.

## Remaining scope and validation limits

- The 1932–1982 and 1982–2026 chapters, their unlock rules, and the future-teacher lesson activity are not implemented in this pass.
- Playwright against the production build confirmed the desktop start CTA is visible at 260×68 px, the CTA opens the prologue, Space activates it, `ATLA` proceeds into the game flow, and `/dedektif` and `/klasik` both return HTTP 200. The reduced-motion mobile screenshot confirms the title and prologue remain legible. Screenshots are in `docs/screenshots/`.
- Headless Chromium in this environment cannot create a WebGL context (`GL_VENDOR = Disabled`, `BindToCurrentSequence failed`). It reaches the app's existing WebGL fallback after skipping the prologue, so the 3D route, artwork visibility, and path-tracing mode could not be tested here. A GPU-enabled browser run remains necessary for those checks.
- Validation command results: `verify-assets` passed (20/20); `typecheck` passed; `lint` passed with two pre-existing unused-variable warnings; `test` passed (51 tests); production `build` passed. The first sandboxed build stalled while Next fetched Google font assets; the network-enabled build completed successfully.
