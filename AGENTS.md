# AGENTS.md — Lasers

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md). Provenance and behavior inventory: [doc/upstream.md](doc/upstream.md).

## Project

SceneryStack port of PhET legacy Java Lasers (SVN r75234). Two independent screens share `common/model/LaserModel.ts` and `common/view/LaserScreenView.ts`. Model time is seconds; apparatus positions retain the upstream 300 × 120 coordinate system. Energy is measured relative to the −13.6 eV ground level. PHYSICS constants document the upstream educational time scale. Particle rendering never advances physics.

## Key files

| File | Purpose |
|---|---|
| `src/LasersColors.ts` | Profile colors (black default / white projector backgrounds; panels and apparatus adapt) |
| `src/LasersConstants.ts` | Physics timing, apparatus coords, populations |
| `src/LasersNamespace.ts` | Namespace for color property names |
| `src/common/model/LaserModel.ts` | Shared laser physics; owned particle records + seeded RNG; aggregate Properties |
| `src/common/view/LaserScreenView.ts` | Shared apparatus / controls composition |
| `src/common/view/LaserArtwork.ts` | Live SVG apparatus geometry (including wavelength spectrum) |
| `src/one-atom/OneAtomScreen.ts` | One Atom screen wrapper |
| `src/one-atom/model/OneAtomModel.ts` | Stationary atom; two levels by default; seed beam; no pump or mirrors at start |
| `src/multiple-atoms/MultipleAtomsScreen.ts` | Multiple Atoms screen wrapper |
| `src/multiple-atoms/model/MultipleAtomsModel.ts` | 30 moving atoms; three levels; pump beam; no seed control at start |
| `src/i18n/StringManager.ts` | Localized strings (en/es/fr) |
| `src/preferences/lasersQueryParameters.ts` | Startup presets `mirrors`, `lowerTransitionView`, `stimulationProbability` → `LaserModelOptions`, plus the `lifetimeBroadening` preference (see `doc/implementation-notes.md`) |
| `doc/upstream.md` | Upstream feature inventory and numerical differences |
| `doc/licenses/` | Retained upstream license text |

## Model

Educator physics, quantities and defaults: [`doc/model.md`](doc/model.md). Architecture and design rationale: [`doc/implementation-notes.md`](doc/implementation-notes.md).

`LaserModel.ts` uses fixed `1/120 s` substeps, a seeded RNG, and owned mutable `Atom`/`Photon` records (refreshing aggregate Properties each step rather than allocating per-photon Properties). Models dispose all owned Properties and their level-change listener; views live for the simulation lifetime.

## Testing

Run `npm run lint && npm run check && npm run build && npm test`. Browser suite: `FUZZ_PORT=5187 npx playwright test tests/browser`. Fuzz: `FUZZ_PORT=5187 npm run test:fuzz`.

## Development notes

- `assets/`: openly licensed laser photograph with a visible glowing discharge tube (see `assets/README.md`) and PhET-authored reference sprites. The live apparatus uses SVG geometry in `LaserArtwork.ts` / `WavelengthControl.ts`.
- `sim.config.json` includes `jpg` in `precacheExtensions` so the apparatus photograph is available on the first offline launch.

## Compliance carve-outs

None. This sim follows the template, the compliance audit and the skill probes without approved deviations.

## Design decisions

Deliberate departures from fleet conventions, kept here to explain them. No Baton check reads this section; exemptions a check needs stay under Compliance carve-outs.

- **Physics departures from the Java original** (decided 2026-12-28): the right mirror reflects R/100, not (R/100)², and a stimulated atom drops to the level matching the emitted photon. Reasons in [`doc/upstream.md`](doc/upstream.md#deliberate-physics-departures); do not "restore" the originals.
- **`assets/`:** contains reference imagery beyond the usual `public/icons/` set; documented in `assets/README.md`.

## Accessibility

Follow [Baton/ACCESSIBILITY.md](https://github.com/OpenLyceum/Baton/blob/main/ACCESSIBILITY.md): PDOM names, per-screen `*ScreenSummaryContent`, and keyboard-help content. Document any intentional deviations under Compliance carve-outs.
