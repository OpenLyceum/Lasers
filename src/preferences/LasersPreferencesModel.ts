/**
 * LasersPreferencesModel.ts
 *
 * Model for the simulation-specific preferences shown in Preferences →
 * Simulation. Each preference Property takes its initial value from the
 * corresponding query parameter in lasersQueryParameters. Reset All leaves
 * preferences alone. The other query parameters only preset play-area controls.
 */

import { BooleanProperty } from "scenerystack/axon";
import type { Tandem } from "scenerystack/tandem";
import LasersNamespace from "../LasersNamespace.js";
import lasersQueryParameters from "./lasersQueryParameters.js";

export class LasersPreferencesModel {
  /** Whether an excited level's line blurs as its lifetime gets shorter (illustrative only). */
  public readonly lifetimeBroadeningProperty: BooleanProperty;

  public constructor(tandem?: Tandem) {
    this.lifetimeBroadeningProperty = new BooleanProperty(lasersQueryParameters.lifetimeBroadening, {
      ...(tandem && { tandem: tandem.createTandem("lifetimeBroadeningProperty") }),
    });
  }

  public reset(): void {
    this.lifetimeBroadeningProperty.reset();
  }
}

LasersNamespace.register("LasersPreferencesModel", LasersPreferencesModel);
