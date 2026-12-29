# Lasers — Implementation Notes

Architecture and design decisions for Lasers. Educator-facing physics and screen defaults are in
[model.md](./model.md); upstream Java class mapping and numerical differences are in
[upstream.md](./upstream.md).

## Architecture

```
src/main.ts
  ├─ src/one-atom/        OneAtomScreen       → OneAtomModel       → OneAtomScreenView
  └─ src/multiple-atoms/  MultipleAtomsScreen → MultipleAtomsModel → MultipleAtomsScreenView

src/common/model/
  └─ LaserModel.ts               shared physics, owned Atom/Photon records, seeded RNG,
                                 aggregate NumberProperty / BooleanProperty readouts

src/common/view/
  ├─ LaserScreenView.ts          shared apparatus, lamps, gauges, energy diagram and controls
  ├─ LasersScreenSummaryContent.ts  live accessible summary over populations and cavity photons
  ├─ LaserArtwork.ts             SVG cavity, lamps, mirrors, photons and standing-wave view
  ├─ WavelengthControl.ts        SVG spectrum slider with localized accessibleName
  └─ EnergyDiagramNode.ts, PowerMeterNode.ts, PhotonWaveRenderer.ts, …

src/Lasers{Colors,Constants,Namespace}.ts
src/preferences/                 lasersQueryParameters (startup presets); LasersPreferencesModel / Node (`lifetimeBroadening`)
src/i18n/                        en / es / fr via StringManager
```

Both screens instantiate `LaserModel` (parameterised by a `multiple` flag and initial level/lamp
settings) and extend `LaserScreenView`; no state is shared across screens.

## Query parameters

Declared and documented in `src/preferences/lasersQueryParameters.ts`; all are `public`. The
first three are startup presets, not live preferences: each already has a live control (Mirrors
checkbox, Lower Transition radio buttons, the Advanced dialog's stimulation slider), so both screens
pass them to `LaserModel` as `LaserModelOptions` and Reset All returns to them. `lifetimeBroadening`
is a preference (Preferences → Simulation), because the play area has no control for it: it applies at
once on both screens, only changes the drawing, and Reset All leaves it alone.

| Parameter | Type | Default | Sets |
|---|---|---|---|
| `mirrors` | boolean | `false` | `mirrorsProperty` (on One Atom this also stops the seed lamp, which runs only with mirrors off) |
| `lowerTransitionView` | `photons` \| `wave` | `photons` | `waveProperty` |
| `stimulationProbability` | number in `RATES.STIMULATION_RANGE` (0–1) | `RATES.STIMULATION_DEFAULT` (0.2) | `stimulationProperty` |
| `lifetimeBroadening` | boolean | `true` | `LasersPreferencesModel.lifetimeBroadeningProperty` → line blur in `EnergyDiagramNode` |

Example: `?screens=2&mirrors=true&stimulationProbability=0.6`.

## Key design decisions

- **Owned mutable particle records instead of per-photon Properties.** Lasing produces hundreds of
  short-lived photons; allocating Axon Properties per photon would thrash listeners and GC.
  `LaserModel` mutates plain `Atom` and `Photon` records in place and updates aggregate
  Properties (per-level populations, horizontal cavity photon count, windowed output rate,
  `explodedProperty`) once per step.
- **Fixed `1/120 s` model substeps and seeded RNG.** Wall-clock `dt` accumulates into `1/120 s`
  substeps and randomness comes from a seeded generator reset by `reset()`, keeping pause, manual
  step and reset deterministic. Ground-state recovery (`0.2 s` simulation cooldown) runs on model
  time rather than the Java original's wall-clock timer thread.
- **View never advances physics.** `LaserArtwork` and `PhotonWaveRenderer` read particle arrays
  and aggregate Properties only, batching photon paths by wavelength for canvas/SVG drawing. The
  wave runs on `LaserModel.time`, so it follows Step, simulation rate, pause and overload.
- **Photons record their source.** `Photon.source` (`pump`, `seed`, `atom`) decides what Beam and
  Wave views hide, so steep atom emissions are never mistaken for pump light.
- **Dialog controls have their own traversal list.** `createLaserControlHelpers` appends each control
  to the list it is given; the Advanced options dialog uses a separate one, because controls in the
  screen's `pdomOrder` are unreachable while a modal dialog is open.
- **Non-overlapping energy sliders.** Middle (`0.5–2.5 eV`) and upper (`2.6–3.4 eV`) `VSlider`
  ranges in `EnergyDiagramNode` are disjoint by construction so level ordering cannot invert.
  Close levels spread their readouts, badges and lifetime rows apart and split their pointer areas.
  Advanced stimulation rules (adjacent-level vs any-lower-level) live in an options dialog.
- **Live SVG apparatus, reference-only legacy rasters.** Default profile uses a dark apparatus
  field and Projector Mode inverts to a white field with contrast-adjusted wavelength hues.
  Upstream raster sprites in `assets/phet/` are kept only as visual reference; the live cavity is
  vector art, and the HeNe photograph dialog (`jpg` listed in `sim.config.json`
  `precacheExtensions`) uses an openly licensed photo (`assets/README.md`).

## Accessibility

- `LasersScreenSummaryContent` derives a live description from level populations, mirror state and
  near-axis cavity photons, disposing its `DerivedProperty` on teardown.
- `OneAtomKeyboardHelpContent` and `MultipleAtomsKeyboardHelpContent` combine slider, time-control
  and checkbox basic-action sections; energy levels are keyboard-operable `VSlider` thumbs and
  `WavelengthControl` binds its localized label as `accessibleName`.

## Testing

- `tests/LaserModel.test.ts` — deterministic model scenarios: absorption within `±0.05 eV`,
  stimulated emission direction and cascade rules, spontaneous lifetime sampling, `R/100`
  output-mirror reflection, emission beside a mirror, output filtering, lasing (`40`) and overload
  (`300`) thresholds, photon visibility by source, pause/step determinism, reset, and the query-parameter startup presets surviving reset.
- `tests/memory-leak.test.ts` — WeakRef/GC disposal checks on `LaserModel` (single and multiple),
  `OneAtomModel`, `MultipleAtomsModel` and `LasersScreenSummaryContent`.
- `tests/browser/lasers.spec.ts` (`npm run test:browser`) — Playwright keyboard-driven checks on
  both screens, the HeNe photograph and Advanced options dialogs, close energy levels, the French
  pump panel, the wave clock and narrow-viewport layout.
