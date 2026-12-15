/**
 * LasersScreenSummaryContent.ts
 *
 * The accessible screen summary shared by the One Atom and Multiple Atoms screens.
 * The live paragraph reports the population of each energy level and the number of
 * photons travelling along the cavity axis, so it updates as the laser runs.
 */
import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import type { LaserModel } from "../model/LaserModel.js";

export class LasersScreenSummaryContent extends ScreenSummaryContent {
  private readonly liveProperty: TReadOnlyProperty<string>;

  public constructor(model: LaserModel) {
    const s = StringManager.getInstance().getLab();
    const liveProperty = new DerivedProperty(
      [
        s.liveStringProperty,
        model.groundPopulationProperty,
        model.middlePopulationProperty,
        model.highPopulationProperty,
        model.horizontalPhotonsProperty,
      ],
      (str, ...values) => values.reduce((a, v, i) => a.replace(`{${i}}`, `${v}`), str),
    );
    super({
      playAreaContent: s.summaryStringProperty,
      controlAreaContent: s.controlsStringProperty,
      interactionHintContent: s.hintStringProperty,
      currentDetailsContent: liveProperty,
    });
    this.liveProperty = liveProperty;
  }

  public override dispose(): void {
    this.liveProperty.dispose();
    super.dispose();
  }
}
