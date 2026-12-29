import { describe, expect, it } from "vitest";
import { LaserModel } from "../src/common/model/LaserModel.js";
import { PhotonWaveRenderer } from "../src/common/view/PhotonWaveRenderer.js";
import { APPARATUS, PHYSICS, RATES, WAVELENGTH } from "../src/LasersConstants.js";

describe("PhET source scenarios", () => {
  it("starts with one ground-state atom, two levels, seed 1/s, and no pump or mirrors", () => {
    const m = new LaserModel(false);
    expect(m.atoms).toHaveLength(1);
    expect(m.groundPopulationProperty.value).toBe(1);
    expect(m.threeLevelsProperty.value).toBe(false);
    expect(m.seedRateProperty.value).toBe(1);
    expect(m.pumpRateProperty.value).toBe(0);
    expect(m.mirrorsProperty.value).toBe(false);
    m.dispose();
  });
  it("absorbs resonant red light but transmits off-resonance light", () => {
    const m = new LaserModel(false);
    const a = m.atoms[0]!;
    expect(m.interact(a, m.addPhoton(a.x, a.y, 0, 440, "seed"))).toBe(false);
    expect(a.level).toBe(0);
    expect(m.interact(a, m.addPhoton(a.x, a.y, 0, 680, "seed"))).toBe(true);
    expect(a.level).toBe(1);
    m.dispose();
  });
  it("stimulates a matching photon pair and enforces the ground cooldown", () => {
    const m = new LaserModel(false);
    const a = m.atoms[0]!;
    m.interact(a, m.addPhoton(a.x, a.y, 0, 680, "seed"));
    m.stimulationProperty.value = 1;
    const incoming = m.addPhoton(a.x, a.y, 0, 680, "seed");
    m.interact(a, incoming);
    const emitted = m.photons.at(-1)!;
    expect(emitted.wavelength).toBe(incoming.wavelength);
    expect(emitted.vx).toBe(incoming.vx);
    expect(emitted.vy).toBe(incoming.vy);
    expect(a.level).toBe(0);
    expect(m.interact(a, incoming)).toBe(false);
    expect(a.level).toBe(0);
    m.dispose();
  });
  it("drops a stimulated upper-level atom to the level that matches the emitted energy", () => {
    const upperToMiddle = PHYSICS.HC / (PHYSICS.HC / WAVELENGTH.PUMP_DEFAULT - PHYSICS.HC / WAVELENGTH.SEED_DEFAULT);
    for (const [wavelength, landing] of [
      [upperToMiddle, 1],
      [WAVELENGTH.PUMP_DEFAULT, 0],
    ] as const) {
      const m = new LaserModel(false);
      m.threeLevelsProperty.value = true;
      m.allStimulatedProperty.value = true;
      m.stimulationProperty.value = 1;
      const a = m.atoms[0]!;
      m.interact(a, m.addPhoton(a.x, a.y, 0, WAVELENGTH.PUMP_DEFAULT, "seed"));
      expect(a.level).toBe(2);
      m.interact(a, m.addPhoton(a.x, a.y, 0, wavelength, "seed"));
      const emitted = m.photons.at(-1)!;
      expect(emitted.wavelength).toBe(wavelength);
      expect(a.level).toBe(landing);
      // A middle-level atom needs a lifetime, or it would decay at once.
      expect(a.remaining > 0).toBe(landing === 1);
      m.dispose();
    }
  });
  it("spontaneously cascades upper to middle to ground", () => {
    const m = new LaserModel(false);
    m.threeLevelsProperty.value = true;
    m.seedRateProperty.value = 0;
    const a = m.atoms[0]!;
    m.interact(a, m.addPhoton(a.x, a.y, 0, 440, "seed"));
    expect(a.level).toBe(2);
    a.remaining = 0;
    m.stepOnce();
    expect(a.level).toBe(1);
    expect(
      m.photons.some(
        (p) =>
          p.upper &&
          Math.abs(
            PHYSICS.HC / p.wavelength - (PHYSICS.HC / WAVELENGTH.PUMP_DEFAULT - PHYSICS.HC / WAVELENGTH.SEED_DEFAULT),
          ) < 1e-8,
      ),
    ).toBe(true);
    a.remaining = 0;
    m.stepOnce();
    expect(a.level).toBe(0);
    m.dispose();
  });
  it("reflects at perfect mirrors and transmits at zero right reflectivity", () => {
    for (const reflectivity of [0, 100]) {
      const m = new LaserModel(false);
      m.mirrorsProperty.value = true;
      m.reflectivityProperty.value = reflectivity;
      const p = m.addPhoton(299, 10, 0, 680, "atom");
      m.stepOnce();
      expect(p.vx).toBe(reflectivity === 100 ? -PHYSICS.PHOTON_SPEED : PHYSICS.PHOTON_SPEED);
      m.dispose();
    }
  });
  it("pauses, manually steps, rejects invalid time and resets deterministically", () => {
    const m = new LaserModel(true);
    const initial = JSON.stringify(m.atoms);
    m.pumpRateProperty.value = RATES.PUMP_MAX_MULTIPLE;
    m.playingProperty.value = false;
    m.step(1);
    expect(m.photons).toHaveLength(0);
    m.stepOnce();
    expect(m.photons.length).toBeGreaterThan(0);
    expect(m.playingProperty.value).toBe(false);
    m.reset();
    expect(JSON.stringify(m.atoms)).toBe(initial);
    expect(m.photons).toHaveLength(0);
    m.step(Number.NaN);
    m.step(-1);
    expect(m.photons).toHaveLength(0);
    m.dispose();
  });
  it("produces identical particle histories across frame rates", () => {
    const a = new LaserModel(true);
    const b = new LaserModel(true);
    a.pumpRateProperty.value = b.pumpRateProperty.value = 200;
    for (let i = 0; i < 600; i++) {
      a.step(1 / 60);
    }
    for (let i = 0; i < 250; i++) {
      b.step(1 / 25);
    }
    expect(a.atoms).toEqual(b.atoms);
    expect(a.photons).toEqual(b.photons);
    a.dispose();
    b.dispose();
  });
  it("supports population inversion and sustained cavity gain with three-level pumping", () => {
    const m = new LaserModel(true, 42);
    m.pumpRateProperty.value = RATES.PUMP_MAX_MULTIPLE;
    m.mirrorsProperty.value = true;
    m.reflectivityProperty.value = 100;
    m.highLifetimeProperty.value = 1;
    m.stimulationProperty.value = 1;
    let inverted = false;
    let horizontal = 0;
    for (let i = 0; i < 3600; i++) {
      m.step(1 / 60);
      inverted ||= m.middlePopulationProperty.value > m.groundPopulationProperty.value;
      horizontal = Math.max(horizontal, m.horizontalPhotonsProperty.value);
    }
    expect(inverted).toBe(true);
    expect(horizontal).toBeGreaterThan(PHYSICS.LASING);
    m.dispose();
  });
});

describe("mirrors and output power", () => {
  /** Multiple-atoms cavity with mirrors on and every atom parked away from the test photons. */
  const createCavity = (reflectivity: number) => {
    const m = new LaserModel(true);
    m.mirrorsProperty.value = true;
    m.reflectivityProperty.value = reflectivity;
    for (const atom of m.atoms) {
      atom.x = 150;
      atom.y = 110;
      atom.vx = atom.vy = 0;
    }
    return m;
  };

  /** Output rate after one meter window in which 40 photons of one kind reach the right mirror. */
  const measureOutput = (wavelength: number, angle: number) => {
    const m = createCavity(0);
    for (let i = 0; i < 40; i++) {
      m.addPhoton(299, 40, angle, wavelength, "atom");
    }
    for (let i = 0; i < PHYSICS.OUTPUT_WINDOW / PHYSICS.STEP_DT + 1; i++) {
      m.stepOnce();
    }
    const output = m.outputProperty.value;
    m.dispose();
    return output;
  };

  it("counts only near-axis lower-transition photons as laser output", () => {
    expect(measureOutput(WAVELENGTH.SEED_DEFAULT, 0)).toBeCloseTo(40, 0);
    expect(measureOutput(WAVELENGTH.SEED_DEFAULT, Math.PI / 6)).toBe(0);
    expect(measureOutput(WAVELENGTH.PUMP_DEFAULT, 0)).toBe(0);
  });

  it("gives no output while the pump is off resonance", () => {
    const m = createCavity(0);
    m.pumpRateProperty.value = RATES.PUMP_MAX_MULTIPLE;
    m.pumpWavelengthProperty.value = 500;
    let peak = 0;
    for (let i = 0; i < 600; i++) {
      m.step(1 / 60);
      peak = Math.max(peak, m.outputProperty.value);
    }
    expect(m.photons.length).toBeGreaterThan(0);
    expect(peak).toBe(0);
    m.dispose();
  });

  it("reflects the stated fraction of photons at the right mirror", () => {
    const m = createCavity(50);
    const photons = Array.from({ length: 4000 }, () => m.addPhoton(299.5, 40, 0, WAVELENGTH.SEED_DEFAULT, "atom"));
    m.stepOnce();
    const reflected = photons.filter((p) => p.vx < 0).length / photons.length;
    expect(m.rightReflectionProbability).toBe(0.5);
    expect(reflected).toBeGreaterThan(0.47);
    expect(reflected).toBeLessThan(0.53);
    m.dispose();
  });

  for (const x of [APPARATUS.BOUNDS_MIN, APPARATUS.BOUNDS_MAX_X]) {
    for (const angle of [0, Math.PI]) {
      it(`keeps both stimulated photons between perfect mirrors: atom at x = ${x}, angle ${angle}`, () => {
        const m = new LaserModel(false);
        m.mirrorsProperty.value = true;
        m.stimulationProperty.value = 1;
        const atom = m.atoms[0]!;
        atom.x = x;
        atom.level = 1;
        atom.remaining = 100;
        const incoming = m.addPhoton(x - 5 * Math.cos(angle), atom.y, angle, WAVELENGTH.SEED_DEFAULT, "seed");
        m.stepOnce();
        expect(atom.level).toBe(0);
        expect(m.photons).toHaveLength(2);
        const outward = x < APPARATUS.WIDTH / 2 ? Math.cos(angle) < 0 : Math.cos(angle) > 0;
        for (const p of m.photons) {
          expect(p.x).toBeGreaterThanOrEqual(0);
          expect(p.x).toBeLessThanOrEqual(APPARATUS.WIDTH);
          expect(Math.sign(p.vx)).toBe(Math.sign(Math.cos(angle)) * (outward ? -1 : 1));
        }
        expect(m.photons).toContain(incoming);
        m.dispose();
      });
    }
  }

  it("keeps spontaneous photons emitted beside a perfect mirror inside, without instant reabsorption", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const m = new LaserModel(false, seed);
      m.mirrorsProperty.value = true;
      const atom = m.atoms[0]!;
      atom.x = seed % 2 ? APPARATUS.BOUNDS_MIN : APPARATUS.BOUNDS_MAX_X;
      atom.level = 1;
      m.stepOnce();
      expect(atom.level).toBe(0);
      expect(m.photons).toHaveLength(1);
      expect(m.photons[0]!.x).toBeGreaterThanOrEqual(0);
      expect(m.photons[0]!.x).toBeLessThanOrEqual(APPARATUS.WIDTH);
      m.dispose();
    }
  });

  it("stops above the overload threshold and recovers on reset", () => {
    const m = createCavity(100);
    const add = (count: number) => {
      for (let i = 0; i < count; i++) {
        m.addPhoton(20, 40, 0, WAVELENGTH.SEED_DEFAULT, "atom");
      }
    };
    add(PHYSICS.KABOOM);
    m.stepOnce();
    expect(m.explodedProperty.value).toBe(false);
    add(1);
    m.stepOnce();
    expect(m.explodedProperty.value).toBe(true);
    const { time } = m;
    const position = m.photons[0]!.x;
    m.step(0.1);
    m.stepOnce();
    expect(m.time).toBe(time);
    expect(m.photons[0]!.x).toBe(position);
    m.reset();
    expect(m.explodedProperty.value).toBe(false);
    expect(m.time).toBe(0);
    m.stepOnce();
    expect(m.time).toBeGreaterThan(0);
    m.dispose();
  });

  it("lases when following the Multiple Atoms hint from the default settings", () => {
    const m = new LaserModel(true);
    m.pumpRateProperty.value = RATES.PUMP_MAX_MULTIPLE;
    m.mirrorsProperty.value = true;
    m.highLifetimeProperty.value = 5;
    let peak = 0;
    for (let i = 0; i < 3600; i++) {
      m.step(1 / 60);
      peak = Math.max(peak, m.horizontalPhotonsProperty.value);
    }
    expect(peak).toBeGreaterThan(PHYSICS.LASING);
    m.dispose();
  });
});

describe("model time, which drives the wave view", () => {
  it("follows Step and the simulation rate, and stops while paused", () => {
    const m = new LaserModel(false);
    m.playingProperty.value = false;
    m.step(0.1);
    expect(m.time).toBe(0);
    for (let i = 0; i < 25; i++) {
      m.stepOnce();
    }
    expect(m.time).toBeCloseTo(1, 1);
    m.reset();
    m.speedProperty.value = 0.1;
    for (let i = 0; i < 60; i++) {
      m.step(1 / 60);
    }
    expect(m.time).toBeCloseTo(0.1, 1);
    m.dispose();
  });
});

describe("photon visibility by source", () => {
  const angles = [0, Math.PI / 6, Math.PI / 3, Math.PI / 2];
  it.each([
    ["photon views", false, false, { pump: true, seed: true, atom: true }],
    ["Beam view", true, false, { pump: false, seed: true, atom: true }],
    ["Wave view", false, true, { pump: true, seed: true, atom: false }],
  ] as const)("%s filters by source at every angle", (_name, beam, wave, expected) => {
    const m = new LaserModel(true);
    m.beamProperty.value = beam;
    m.waveProperty.value = wave;
    for (const source of ["pump", "seed", "atom"] as const) {
      for (const angle of angles) {
        const p = m.addPhoton(150, 60, angle, WAVELENGTH.SEED_DEFAULT, source);
        expect(PhotonWaveRenderer.isPhotonVisible(p, m)).toBe(expected[source]);
      }
    }
    m.dispose();
  });

  it("shows upper-transition photons only when requested, including in Wave view", () => {
    const m = new LaserModel(true);
    m.waveProperty.value = true;
    const p = m.addPhoton(150, 60, 0, 1240, "atom", true);
    expect(PhotonWaveRenderer.isPhotonVisible(p, m)).toBe(false);
    m.showUpperProperty.value = true;
    expect(PhotonWaveRenderer.isPhotonVisible(p, m)).toBe(true);
    m.dispose();
  });
});

describe("Startup presets (?mirrors, ?lowerTransitionView, ?stimulationProbability)", () => {
  it("starts on, and resets to, the requested mirrors, wave view and stimulation probability", () => {
    const m = new LaserModel(true, undefined, { mirrors: true, waveView: true, stimulation: 0.9 });
    expect(m.mirrorsProperty.value).toBe(true);
    expect(m.waveProperty.value).toBe(true);
    expect(m.stimulationProperty.value).toBe(0.9);
    m.mirrorsProperty.value = false;
    m.waveProperty.value = false;
    m.stimulationProperty.value = RATES.STIMULATION_DEFAULT;
    m.reset();
    expect(m.mirrorsProperty.value).toBe(true);
    expect(m.waveProperty.value).toBe(true);
    expect(m.stimulationProperty.value).toBe(0.9);
    m.dispose();
  });
});
