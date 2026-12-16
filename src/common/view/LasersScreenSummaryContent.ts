/**
 * LasersScreenSummaryContent.ts
 *
 * Shared base for the One Atom and Multiple Atoms screen summaries.
 * The live paragraph reports the population of each energy level and the number of
 * photons travelling along the cavity axis, so it updates as the laser runs.
 */
import { PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import type { LaserModel } from "../model/LaserModel.js";

export type LaserScreenA11yStrings = {
  readonly screenSummary: {
    readonly playAreaStringProperty: TReadOnlyProperty<string>;
    readonly controlAreaStringProperty: TReadOnlyProperty<string>;
    readonly interactionHintStringProperty: TReadOnlyProperty<string>;
  };
  readonly currentDetailsStringProperty: TReadOnlyProperty<string>;
};

export class LasersScreenSummaryContent extends ScreenSummaryContent {
  private readonly liveProperty: PatternStringProperty<Record<string, TReadOnlyProperty<number>>>;

  public constructor(model: LaserModel, a11y?: LaserScreenA11yStrings) {
    const strings = StringManager.getInstance();
    const screenA11y =
      a11y ?? (model.multiple ? strings.getMultipleAtomsA11yStrings() : strings.getOneAtomA11yStrings());
    const liveProperty = new PatternStringProperty(screenA11y.currentDetailsStringProperty, {
      ground: model.groundPopulationProperty,
      middle: model.middlePopulationProperty,
      upper: model.highPopulationProperty,
      photons: model.horizontalPhotonsProperty,
    });
    super({
      playAreaContent: screenA11y.screenSummary.playAreaStringProperty,
      controlAreaContent: screenA11y.screenSummary.controlAreaStringProperty,
      interactionHintContent: screenA11y.screenSummary.interactionHintStringProperty,
      currentDetailsContent: liveProperty,
    });
    this.liveProperty = liveProperty;
  }

  public override dispose(): void {
    this.liveProperty.dispose();
    super.dispose();
  }
}
