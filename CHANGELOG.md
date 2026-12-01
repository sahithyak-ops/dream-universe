# Changelog

All notable project changes are recorded here.

## 2026-12-01

### Added

- Public-release documentation and architecture notes.
- Captured application references in `docs/images/banner.png` and `docs/images/screenshots/`.
- Built-in Node.js tests for deterministic generation, world properties, life systems, civilization generation and simulation behavior.

### Changed

- Rebuilt the application shell around normal document flow with responsive Grid and Flexbox layout.
- Added responsive Three.js container sizing through `ResizeObserver`.
- Added seeded visual randomness for stars, rings, moons and procedural textures.
- Added localStorage validation for saved discoveries and evolution state.

### Verification

- `npm test`: 6 passing tests.
- `npm run build`: successful; Vite reports the existing large Three.js bundle warning.
