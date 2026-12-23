# Lasers — Model

The physics behind Lasers, for educators. Architecture: [implementation-notes.md](./implementation-notes.md).
Upstream provenance and numerical differences from the Java original: [upstream.md](./upstream.md).

## Overview

A classroom model of how a laser works: atoms with two or three energy levels, a pump lamp that
promotes them, seed light that starts stimulated emission, and cavity mirrors that send photons back
through the gain medium. Students watch population inversion build, see stimulated emission copy a
photon in its own direction, and see the internal photon count and output power climb once the
cavity is fed faster than it leaks.

Two screens share one physics model with different starting configurations:

| | One Atom | Multiple Atoms |
|---|---|---|
| Atoms | 1, stationary at the cavity centre | 30, drifting and bouncing inside the cavity |
| Levels | two (three optional) | three |
| Seed lamp | 1 photon/s at 680 nm; runs only while mirrors are off | none |
| Pump lamp | 440 nm, 0 – 200 photons/s; runs only with three levels | 440 nm, 0 – 400 photons/s, starts at 0 |
| Mirrors | off | off |

## Quantities and units

Energies are measured from the ground level, which is the model's zero (the constants file notes
it stands for a −13.6 eV ground level; the energy diagram shows only energies above it). Wavelength and energy are linked by λ = hc/E with
hc = 1239.841984 eV·nm.

| Quantity | Units | Range | Default |
|---|---|---|---|
| Middle level energy | eV above ground | 0.5 – 2.5 | hc/680 nm ≈ 1.82 |
| Upper level energy | eV above ground | 2.6 – 3.4 | hc/440 nm ≈ 2.82 |
| Pump / seed wavelength | nm | 380 – 780 | 440 / 680 |
| Middle / upper lifetime τ | model ms | 1 – 400 | 400 / 100 |
| Seed rate | photons/s | 0 – 30 | 1 |
| Pump rate | photons/s | 0 – 200 (One Atom), 0 – 400 (Multiple) | 0 |
| Stimulation probability | — | 0 – 1 | 0.2 |
| Output-mirror reflectivity R | % | 0 – 100 | 100 |
| Simulation speed | × | 0.1 – 2 | 1 |
| Resonance window | eV | — | ±0.05 |

Time is educational, not laboratory: 1 s of simulation time is 300 model ms on the lifetime scale,
so cascades and lasing are visible. Photons move at 150 apparatus units/s in a 300 × 120 cavity;
positions are apparatus units, not metres.

## Governing rules

- **Absorption** is tested first when a photon meets an atom. If the photon energy matches a gap
  from the atom's level to any higher level within ±0.05 eV, the atom jumps to that level and the
  photon disappears.
- **Stimulated emission.** Otherwise, if the atom is excited and the photon matches a downward gap
  within ±0.05 eV, then with the stimulation probability (default 0.2) the atom emits a copy of
  the photon in the same direction and returns to the ground level. By default any lower level can
  be stimulated; the advanced option restricts it to the adjacent level. As in the Java original,
  an atom stimulated from the upper level drops straight to ground.
- **Spontaneous decay.** On entering an excited level the atom draws a lifetime τ√(−ln U) (U
  uniform on (0, 1]) from that level's lifetime control. When it expires the atom drops one level
  and emits a photon of that gap's wavelength: along the cavity axis (left or right) with
  probability 0.1, otherwise in a uniformly random direction.
- **Ground recovery.** After reaching the ground level an atom ignores photons for 0.2 s of
  simulation time, so the ground state is not refilled instantly.
- **Mirrors.** With mirrors on, the left mirror reflects every photon. The right mirror reflects
  with probability (R/100)², because the Java model sampled reflectivity twice; transmitted near-axis
  photons on the middle→ground transition are counted as output. A photon emitted beside a mirror is
  reflected or transmitted by it like any other. A reflected photon within 3° of the axis is made exactly horizontal.
- **Internal photons and overload.** The power meter's internal bar counts photons inside the
  cavity that travel within 3° of the axis and match the middle→ground transition. Above 300 such
  photons the laser "explodes" and the simulation stops until reset.
- **Output power** is the number of photons transmitted by the right mirror per second, averaged
  over 1 s windows, not a calibrated wattage. Only photons that the internal meter would count
  (within 3° of the axis, middle→ground transition) are included, so pump light and off-axis
  fluorescence give no output.

Population gauges count atoms on the ground, middle and upper levels at every step.

## Simplifications and assumptions

- Ideal two- or three-level atoms; no Doppler broadening, collisions or lineshape beyond the fixed
  ±0.05 eV match window.
- Lifetime broadening drawn on the energy diagram is illustrative (softer, wider lines for shorter
  τ), not a calibrated uncertainty in eV, and does not change the resonance window.
- The cavity is two plane mirrors with the double reflectivity sampling and near-axis collimation
  of the upstream model, not an electromagnetic mode calculation. The "wave" view is a schematic
  whose amplitude grows as the square root of the internal photon count; beyond the right mirror it
  is scaled by √(1 − (R/100)²), the square root of the transmitted fraction. It runs on model time.
- Photon colours follow wavelength; ultraviolet and infrared use symbolic colours. Atom colour
  encodes level.

## References

- Port of PhET's Java *Lasers* simulation and its shared quantum code (SVN r75234, University of
  Colorado). [upstream.md](./upstream.md) maps each upstream class to this model and lists the
  numerical differences.
