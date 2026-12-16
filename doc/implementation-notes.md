# Implementation notes - Lasers

Architecture and design decisions. Physics for educators: [model.md](./model.md).
Upstream inventory and attribution: [upstream.md](./upstream.md).

## Layout

```
main.ts
  ├─ OneAtomScreen       → OneAtomModel       → OneAtomScreenView (extends LaserScreenView)
  └─ MultipleAtomsScreen → MultipleAtomsModel → MultipleAtomsScreenView (extends LaserScreenView)

src/common/model/
  └─ LaserModel.ts          shared physics; owned Atom/Photon records + seeded RNG;
                            aggregate NumberProperty / BooleanProperty readouts

src/common/view/
  ├─ LaserScreenView.ts             apparatus, lamps, gauges, energy chart, controls
  ├─ LasersScreenSummaryContent.ts  shared accessible screen summary with live populations
  ├─ LaserArtwork.ts                SVG cavity / lamps / mirrors / photons / wave
  ├─ WavelengthControl.ts           SVG spectrum slider with accessibleName
  └─ …                              EnergyDiagramNode, PowerMeterNode, PhotonWaveRenderer, sidebar helpers

src/one-atom/               stationary single atom; two levels; seed by default; OneAtomKeyboardHelpContent
src/multiple-atoms/         30 moving atoms; three levels; pump by default; MultipleAtomsKeyboardHelpContent
src/preferences/            lasersQueryParameters + Preferences dialog
src/i18n/                   en / es / fr via StringManager
```

Both screens construct independent `LaserModel` instances (same class,
`multiple` flag) and subclasses of the shared accessible `LaserScreenView`.
There is no cross-screen state.

## Principles

- **Owned particle records, not per-photon Properties.** Hundreds of short-lived
  photons would thrash Axon if each were a Property. The model mutates plain
  `Atom` / `Photon` objects and refreshes aggregate Properties (populations,
  horizontal photon count, output rate, exploded) each step.
- **Seeded RNG + fixed substeps.** Integration uses 1/120 s model substeps
  accumulated from wall `dt`, so pause, manual step, and reset stay
  deterministic. Ground-state recovery is a simulation-time cooldown, not a
  wall-clock thread (unlike the Java original).
- **View never advances physics.** Drawing reads particle arrays and Properties
  only; photon paths are grouped by wavelength for rendering.
- **Energy levels as accessible controls.** Level lines are `VSlider` thumbs;
  lifetimes sit beside them. Middle and upper energy ranges do not overlap, so
  ordering cannot invert. Advanced stimulation options live in a dialog.
- **Accessibility & keyboard help.** `LasersScreenSummaryContent` (in its own
  class under `src/common/view/`) derives a live summary over level populations
  and horizontal cavity photons and disposes its `DerivedProperty` on teardown.
  `OneAtomKeyboardHelpContent` and `MultipleAtomsKeyboardHelpContent` pair
  `BasicActionsKeyboardHelpSection({ withCheckboxContent: true })` with
  `SliderControlsKeyboardHelpSection` and `TimeControlsKeyboardHelpSection`.
  `WavelengthControl` passes its localized title as `accessibleName`.

## Defaults by screen

| | One Atom | Multiple Atoms |
|---|---|---|
| Atoms | 1, fixed position | 30, moving |
| Levels | two (three optional) | three |
| Seed | on (1/s @ 680 nm) | no seed control at start |
| Pump | off | on (0/s @ 440 nm initially; rate up to 400/s) |
| Mirrors | off | off |

Constants live in `LasersConstants.ts` (`PHYSICS`, `WAVELENGTH`, `ENERGY`,
`RATES`, apparatus layout). Resonance tolerance 0.05 eV; stimulation default
0.2; lasing / overload thresholds 40 / 300 near-horizontal lower-transition
photons.

## Presentation notes

- Default profile: black apparatus field, dark panels; Projector Mode inverts
  to white field / light panels. Wavelength hues adjust for contrast only.
- Live apparatus is SceneryStack SVG (`LaserArtwork.ts`); upstream raster
  sprites under `assets/phet/` are reference only.
- Photograph dialog uses an openly licensed HeNe image (see `assets/README.md`
  and [upstream.md](./upstream.md)).
- Legacy Java developer view options (photon diameter, comet shape, profiling,
  …) are not ported.

## Verification

Requires Node >= 26 (`engines.node` / `devEngines.runtime`).

- **Unit & disposal tests** (`npm test`, Vitest with `happy-dom` and `--expose-gc`):
  `tests/LaserModel.test.ts` (source-defined scenarios; not a live Java oracle)
  and `tests/memory-leak.test.ts` (covering `LaserModel` single/multiple,
  `OneAtomModel`, `MultipleAtomsModel`, and `LasersScreenSummaryContent` via
  `tests/helpers/memoryLeak.ts`, plus inherited `dispose()` checks).
- **Architecture & Biome plugins:** `tests/architecture.node-test.ts` and
  `tests/biome-plugins.node-test.ts` (`npm run test:architecture`), plus
  `npm run check:architecture` and `npm run check:unused`.
- **Browser, fuzz & soak:** keyboard-driven Playwright on both screens, photo
  dialog, and narrow viewport in `tests/browser/lasers.spec.ts`
  (`npm run test:browser`); pointer and keyboard fuzz in `tests/fuzz/fuzz.spec.ts`
  (`npm run test:fuzz`); headless and browser memory soaks in
  `tests/soak/headless.soak.ts` and `tests/soak/browser.spec.ts`
  (`npm run test:soak`).
- Commands: `npm run lint && npm run check && npm run check:architecture && npm run check:unused && npm run build && npm test`.

## Private-phase note

Private development may omit deployment and fleet registration; CI still runs
lint / typecheck / tests / build through Baton’s reusable workflow. Compliance
carve-outs for that phase are listed in `AGENTS.md`.
