# Dream Universe Architecture

Dream Universe is a client-only Vite application. The browser owns the 3D scene, procedural world data, fictional life systems, simulation state and discovery archive. There is no backend or database.

## Runtime flow

```mermaid
flowchart TD
    UI[index.html and style.css] --> APP[src/main.js]
    APP --> GALAXY[src/galaxy.js]
    GALAXY --> PLANET[src/planet-generator.js]
    APP --> LIFE[src/species.js]
    APP --> CIV[src/civilization.js]
    APP --> LANG[src/language.js]
    APP --> HISTORY[src/history.js]
    APP --> SIM[src/simulation.js]
    SIM --> EVENTS[src/events.js]
    APP --> ARCHIVE[src/discovery-archive.js]
    ARCHIVE --> STORAGE[(localStorage)]
    SIM --> STORAGE
    GALAXY --> WEBGL[Three.js WebGL canvas]
```

## Main modules

- `src/main.js` coordinates UI events, dossier rendering, archive actions and simulation controls.
- `src/planet-generator.js` creates reproducible planet records from a seed.
- `src/galaxy.js` owns the Three.js scene, camera, controls, procedural textures, rings, moons, atmosphere and render loop.
- `src/species.js` derives species from temperature, atmosphere, gravity, resources and habitability.
- `src/civilization.js` creates an intelligent civilization only when the generated environment and seeded emergence rules allow it.
- `src/language.js` derives a language, writing system, vocabulary and motto from the civilization seed.
- `src/history.js` creates a chronological fictional history.
- `src/simulation.js` evolves civilization metrics, applies decisions, stores snapshots and selects eras.
- `src/events.js` provides deterministic dynamic events for the evolution engine.
- `src/discovery-archive.js` stores, validates and retrieves saved planet discoveries.

## Determinism

The generator hashes the supplied seed into a repeatable pseudo-random stream. The same seed produces the same planet properties and the same downstream life, civilization, language, history and simulation outcomes when the same decisions are applied in the same order.

## Rendering and resizing

The Three.js renderer is mounted inside `#universe`, which lives in the responsive hero visual container. `ResizeObserver` reads that container’s bounds and updates both the renderer size and camera aspect ratio. The scene exposes `dispose()` to stop animation, disconnect observation, dispose controls and release GPU resources.

## Persistence

Discovery records and civilization evolution state are stored in browser `localStorage` under namespaced keys. Loading validates the stored shape and falls back to a clean state when data is missing or malformed.

## Testing

The project uses Node’s built-in test runner. Tests cover deterministic seeds, all eight planet categories, structural life and civilization data, barren worlds, simulation bounds, events, decisions, reset behavior, slider snapshots and corrupted storage handling.
