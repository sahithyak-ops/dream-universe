# Dream Universe

### A procedural atlas of fictional worlds

![Dream Universe banner](./docs/images/banner.png)

[![JavaScript](https://img.shields.io/badge/JavaScript-ESM-F7DF1E?logo=javascript&logoColor=111827)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-black?logo=threedotjs)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![WebGL](https://img.shields.io/badge/WebGL-Interactive_3D-990000)](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API)

Dream Universe is a browser-based exploration atlas for fictional planets. Each world is generated from a seed, rendered as an interactive Three.js scene and documented through a planetary dossier. Inhabited worlds can include procedural species, civilizations, languages, histories and a simplified civilization evolution simulation.

## Feature showcase

- Interactive 3D planets with atmosphere, moons, rings, textures and camera controls.
- Deterministic planet generation across eight fictional planet categories.
- Seed-driven species, civilization, language and history dossiers.
- Discovery archive with search, save, revisit and deletion.
- Civilization evolution with eras, decisions, events, statistics and timeline controls.
- Responsive editorial interface with keyboard-focus states and mobile layouts.

## Screenshots

The gallery contains screenshots captured from the local application during release preparation.

| Desktop explorer | Mobile explorer |
| --- | --- |
| ![Desktop explorer](./docs/images/screenshots/explorer-desktop.png) | ![Mobile explorer](./docs/images/screenshots/explorer-mobile.png) |

## How generation works

The planet generator hashes the input seed into a deterministic pseudo-random sequence. That sequence selects a planet category and derives related properties such as radius, gravity, temperature, atmosphere, resources, habitability, moons, rings and visual palette.

Downstream systems use the same world seed. Environmental conditions influence whether life is plausible, what traits species receive and whether an intelligent civilization emerges. Civilization details then seed the language and history generators. This keeps the same planet reproducible without an external AI service or backend.

## Civilization and evolution engine

Civilized worlds receive a fictional population, government, culture, energy source, technology profile, architecture, transportation, economy and discoveries. The evolution engine advances bounded values for population, technology, energy, resources, stability, education, infrastructure, settlements and science.

Progression depends on current technology, resources and decisions rather than elapsed time alone. Scientific investment, ecosystem protection, renewable energy, settlement expansion, education and neighboring-planet exploration create deterministic consequences and historical events. Barren worlds do not receive a civilization simulation.

## System architecture

```mermaid
flowchart LR
    Browser[Browser UI] --> Main[src/main.js]
    Main --> Generator[planet-generator.js]
    Main --> Galaxy[galaxy.js]
    Main --> Dossier[species / civilization / language / history]
    Main --> Simulation[simulation.js + events.js]
    Main --> Archive[discovery-archive.js]
    Galaxy --> Three[Three.js WebGL scene]
    Simulation --> LocalStorage[(localStorage)]
    Archive --> LocalStorage
```

See the detailed module notes in [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

## Project structure

```text
.
├── docs/
│   ├── ARCHITECTURE.md
│   └── images/
│       ├── banner.png
│       └── screenshots/
│           ├── explorer-desktop.png
│           └── explorer-mobile.png
├── public/
│   ├── favicon.svg
│   ├── logo-mark.svg
│   └── logo.svg
├── src/
│   ├── civilization.js
│   ├── discovery-archive.js
│   ├── events.js
│   ├── galaxy.js
│   ├── history.js
│   ├── language.js
│   ├── main.js
│   ├── planet-generator.js
│   ├── simulation.js
│   ├── species.js
│   └── style.css
├── tests/
│   └── dream-universe.test.js
├── index.html
├── package.json
└── vite.config.js
```

## Installation and execution

Requirements: Node.js with npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build and preview it:

```bash
npm run build
npm run preview
```

## Testing

Run the built-in test suite with:

```bash
npm test
```

Release preparation result: 6 tests passed, 0 failed. The tests cover seed reproducibility, eight planet categories, species and civilization structure, language and history generation, barren-world handling, simulation bounds, decisions, resets, snapshots and malformed localStorage data.

`npm run build` completed successfully. Vite reports a non-blocking warning that the minified Three.js bundle is above the default 500 kB threshold.

## Technical learning outcomes

- Seeded pseudo-random generation and reproducible procedural content.
- Three.js scene composition, camera controls, WebGL rendering and resource disposal.
- Rule-based worldbuilding from environmental constraints.
- Bounded state transitions and deterministic event generation.
- Local persistence with validation and recovery from malformed data.
- Responsive CSS Grid/Flexbox layout and container-based canvas resizing.
- Lightweight automated testing with Node’s built-in test runner.

## Known limitations

- The Three.js bundle exceeds Vite’s default 500 kB warning threshold.
- The application is fictional and simplified; its civilization model is not a scientific or demographic model.
- Persistence is browser-local and does not synchronize between devices.
- WebGL availability, clipboard permissions and offline font loading vary by browser and device.
- Cross-browser and long-duration performance profiling still require manual verification.

## License

No license has been declared yet. Add a license before accepting external contributions or redistributing the project.
