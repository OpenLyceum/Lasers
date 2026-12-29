/**
 * lasersQueryParameters.ts
 *
 * Sim-specific startup query parameters. This is the single place where every
 * sim-specific query parameter is declared and documented. Public-facing
 * parameters (intended for end users / sharing links) must set `public: true`.
 *
 * ── How to add a query parameter ──────────────────────────────────────────────
 * 1. Add an entry below with a `type`, `defaultValue`, and (if user-facing)
 *    `public: true`. Add `isValidValue` to bound numeric ranges.
 * 2. If it should also be user-editable at runtime, surface it as a preference
 *    in LasersPreferencesModel (initialize that Property from this query parameter).
 *
 * Usage: append e.g. `?mirrors=true&lowerTransitionView=wave` to the sim URL.
 */

import { logGlobal } from "scenerystack/phet-core";
import { QueryStringMachine } from "scenerystack/query-string-machine";
import { RATES } from "../LasersConstants.js";
import LasersNamespace from "../LasersNamespace.js";

const lasersQueryParameters = QueryStringMachine.getAll({
  /**
   * Whether both screens start (and Reset All returns) with the cavity mirrors
   * on. Off by default so students first see spontaneous emission escape in all
   * directions. Turn it on for a lasing demonstration that skips straight to
   * the cavity build-up.
   */
  mirrors: {
    type: "boolean",
    defaultValue: false,
    public: true,
  },

  /**
   * How the lower (middle → ground) transition is drawn at startup and after
   * Reset All on both screens: `photons` (individual photon dots, the default)
   * or `wave` (the coherent standing wave in the cavity). Use `wave` when the
   * lesson is about coherence rather than counting photons.
   */
  lowerTransitionView: {
    type: "string",
    defaultValue: "photons",
    validValues: ["photons", "wave"],
    public: true,
  },

  /**
   * Initial probability (0–1) that a resonant photon stimulates emission from an
   * excited atom, also restored by Reset All; the Advanced dialog still changes
   * it live. Default 0.2. A higher value makes population inversion turn into
   * lasing sooner, which helps a short classroom demo; a lower one shows why a
   * cavity needs many passes.
   */
  stimulationProbability: {
    type: "number",
    defaultValue: RATES.STIMULATION_DEFAULT,
    isValidValue: (value: number) => RATES.STIMULATION_RANGE.contains(value),
    public: true,
  },
  /**
   * Whether an excited level's line blurs as its lifetime gets shorter. On by
   * default. The blur illustrates lifetime broadening and changes nothing in the
   * model, so turn it off for a class that has not met the idea and expects sharp
   * levels. Also in Preferences → Simulation, since the play area has no control
   * for it.
   */
  lifetimeBroadening: {
    type: "boolean",
    defaultValue: true,
    public: true,
  },
});

LasersNamespace.register("lasersQueryParameters", lasersQueryParameters);

// Log query parameters (for the console / PhET-iO).
logGlobal("phet.chipper.queryParameters");

export default lasersQueryParameters;
