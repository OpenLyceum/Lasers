/**
 * LasersPreferencesModel.ts
 *
 * Model for the simulation-specific preferences shown in Preferences →
 * Simulation. Currently empty: the sim's query parameters (`mirrors`,
 * `lowerTransitionView`, `stimulationProbability`) are startup presets read by
 * both screens, because the play area already has live controls for each.
 * Add Properties here when the sim gains real preferences.
 * The constructor keeps an optional tandem so main.ts can pass one without
 * changing call sites when preferences are added later.
 */

import type { Tandem } from "scenerystack/tandem";
import LasersNamespace from "../LasersNamespace.js";
import "./lasersQueryParameters.js";

export class LasersPreferencesModel {
  // biome-ignore lint/complexity/noUselessConstructor: tandem reserved for future preference Properties
  public constructor(_tandem?: Tandem) {
    // No sim-specific preferences yet.
  }

  public reset(): void {
    // No-op until preferences are added.
  }
}

LasersNamespace.register("LasersPreferencesModel", LasersPreferencesModel);
