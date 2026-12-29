/**
 * LasersPreferencesNode.ts
 *
 * Custom preferences UI shown in Preferences → Simulation. Controls are bound to
 * LasersPreferencesModel Properties (initial values from query parameters).
 */

import { RichText, Text, VBox } from "scenerystack/scenery";
import { PhetFont } from "scenerystack/scenery-phet";
import { Checkbox } from "scenerystack/sun";
import type { Tandem } from "scenerystack/tandem";
import { StringManager } from "../i18n/StringManager.js";
import LasersColors from "../LasersColors.js";
import { LASERS_PREFERENCES_NODE_SETTINGS } from "../LasersConstants.js";
import LasersNamespace from "../LasersNamespace.js";
import type { LasersPreferencesModel } from "./LasersPreferencesModel.js";

const SETTINGS = LASERS_PREFERENCES_NODE_SETTINGS;

/** Preferences dialog content sits on a light background regardless of color profile. */
const PREFERENCES_TEXT_FILL = LasersColors.controlSurfaceTextColorProperty;

export class LasersPreferencesNode extends VBox {
  public constructor(preferencesModel: LasersPreferencesModel, tandem?: Tandem) {
    const prefStrings = StringManager.getInstance().getPreferences();

    const header = new Text(prefStrings.titleStringProperty, {
      font: new PhetFont({ size: SETTINGS.HEADER_FONT_SIZE, weight: "bold" }),
      fill: PREFERENCES_TEXT_FILL,
    });

    const checkbox = new Checkbox(
      preferencesModel.lifetimeBroadeningProperty,
      new Text(prefStrings.lifetimeBroadeningStringProperty, {
        font: new PhetFont(SETTINGS.LABEL_FONT_SIZE),
        fill: PREFERENCES_TEXT_FILL,
        maxWidth: SETTINGS.DESCRIPTION_LINE_WRAP,
      }),
      {
        checkboxColor: PREFERENCES_TEXT_FILL,
        checkboxColorBackground: LasersColors.controlSurfaceColorProperty,
        accessibleName: prefStrings.lifetimeBroadeningStringProperty,
        accessibleHelpText: prefStrings.lifetimeBroadeningDescriptionStringProperty,
        ...(tandem && { tandem: tandem.createTandem("lifetimeBroadeningCheckbox") }),
      },
    );

    const description = new RichText(prefStrings.lifetimeBroadeningDescriptionStringProperty, {
      font: new PhetFont(SETTINGS.DESCRIPTION_FONT_SIZE),
      fill: PREFERENCES_TEXT_FILL,
      lineWrap: SETTINGS.DESCRIPTION_LINE_WRAP,
    });

    super({
      align: "left",
      spacing: SETTINGS.SPACING,
      children: [header, checkbox, description],
    });
  }
}

LasersNamespace.register("LasersPreferencesNode", LasersPreferencesNode);
