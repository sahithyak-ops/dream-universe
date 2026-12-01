# Dream Universe v1.0 Release Audit

Audit date: 2026-12-01  
Scope: Vite, vanilla JavaScript, Three.js explorer and Phase 1–5 systems

## Final status

**Release candidate: PASS with known limitations.**

- Automated tests: **6 passed, 0 failed**
- Production build: **passed**
- Source diagnostics: **no errors** in audited source and test files
- Browser smoke test: **passed for the flows listed below**
- Build warning: Three.js bundle is approximately 596 kB minified; this is a performance optimization item, not a build failure.

## Features tested

- Three.js scene boot, canvas rendering, camera reset, orbit controls and rotation toggle
- Seeded planet generation and all eight planet categories
- Planet properties, atmosphere, textures, moons and ring branches
- Overview, Ecosystem, Civilization, Language, History and Evolution dossier tabs
- Species, civilization, language and history generation
- Barren/unexplored planet handling
- Simulation advancement by 10/100/500 years
- Automatic simulation and pause behavior
- Timeline reset and slider snapshot navigation
- All six civilization decisions and event feed updates
- Discovery archive save, search, revisit and deletion
- Archive persistence after page refresh
- Long seed input and responsive 320px viewport smoke behavior
- Corrupted localStorage fallback behavior

## Test methods

### Automated

Added Node’s built-in test runner at [tests/dream-universe.test.js](./tests/dream-universe.test.js), covering:

1. Identical seed reproducibility.
2. All eight category generation and property bounds.
3. Species/civilization/language/history structure.
4. Barren planets without civilization or simulation state.
5. Simulation bounds, event generation, snapshots and era progression.
6. Decisions, deterministic replay, reset, slider selection and corrupted storage.

Commands run:

```text
npm.cmd test
npm.cmd run build
```

### Browser smoke testing

Ran the app from a local Vite server and inspected the live DOM/accessibility tree. Confirmed:

- The 3D explorer loaded and rendered a canvas.
- Explore opened the dossier with generated content.
- All dossier tabs rendered content, including the Evolution tab.
- Evolution advanced from 0 to 10 years and automatic simulation advanced repeatedly.
- Pause changed the control back to `AUTO SIMULATE` and stopped advancement.
- Reset restored the original civilization state.
- Rotation and camera reset controls produced their expected status messages.
- A 1,000-character seed generated successfully.
- Archive save/search/revisit/delete worked.
- An archived discovery remained present after page refresh.
- At 320×568, compact labels and controls were present and the dossier remained viewport-scrollable.

Pixel-level visual comparison across browsers and devices was not performed.

## Passed tests

All six automated tests passed. Browser smoke flows listed above passed after two focused fixes were applied during the audit.

## Failed tests

No final automated tests failed.

One initial test incorrectly assumed a specific seed would produce a Barren planet. The test was corrected to deterministically search for a Barren seed; this was a test defect, not an application defect.

## Bugs identified and fixed

### Unseeded visual randomness

Moon crater placement, ring particles and star placement used `Math.random()`. Visual output could differ between visits to the same seed. These paths now use seeded random streams in [galaxy.js](./src/galaxy.js).

### Shared procedural texture pattern

Planet texture noise used fixed numeric seeds, so terrain structure was not fully tied to the planet seed. Texture noise now incorporates `hashSeed(world.seed)`.

### Three.js timer deprecation warning

The browser reported the deprecated `THREE.Clock` warning. The render loop now uses `THREE.Timer` and disposes it during teardown.

### Missing Three.js teardown path

The galaxy API now exposes `dispose()`, cancels the animation frame, removes the resize listener, disposes controls, textures, materials, geometries, renderer resources and the canvas element.

### Corrupted persistence handling

Simulation loading now validates stored shape and types before accepting data. Discovery archive reads now reject non-array JSON, and archive/simulation writes tolerate restricted storage environments.

### Simulation population cap regression

Some generated civilizations began above the old 80B simulation cap, causing an immediate population drop on the first advance. The bounded simulation cap is now 120B, matching generated baselines while remaining finite.

### Dossier overflow

Long dossiers could place Save and Close controls outside the viewport. The dossier now scrolls within `calc(100vh - 48px)`, and long seed labels wrap safely.

### Simulation timer lifecycle

World generation and archive restoration now stop any active simulation timer and close the dossier, preventing an old simulation state from being applied to a new world.

## Known limitations

- The Three.js bundle exceeds the default 500 kB warning threshold. Code splitting or a production compression strategy could reduce initial download cost.
- The managed development environment emitted a `devframe` registry `EPERM` warning while stopping the local server; this is outside the application and did not affect the Vite app.
- No cross-browser matrix was run.
- No long-duration heap/profile run was performed; the new teardown path is source-reviewed and the app uses a single galaxy animation loop.
- WebGL behavior on devices without hardware acceleration was not verified.
- The app uses a Google Fonts import, so typography can fall back when offline.
- The simulation is intentionally fictional and simplified; it is not a scientific or demographic model.
- The browser smoke test used accessibility snapshots and live interactions rather than pixel-diff screenshots.

## Tests requiring manual verification before public release

- Chrome, Firefox and Safari on desktop.
- iOS Safari and Android Chrome at small and large device sizes.
- WebGL-disabled or low-power devices.
- Extended automatic simulation runs with DevTools memory and performance panels.
- Visual quality of planet textures, rings, moons and atmosphere under different GPU drivers.
- Clipboard permission behavior for the Copy Seed button.
- Offline behavior and font fallback.

## Final build status

`npm.cmd run build` completed successfully with Vite. The only reported warning is the existing large Three.js output chunk.
