import type { TReadOnlyProperty } from "scenerystack/axon";
import type { ScreenViewOptions } from "scenerystack/sim";
import { LaserScreenView } from "../../common/view/LaserScreenView.js";
import type { MultipleAtomsModel } from "../model/MultipleAtomsModel.js";
import { MultipleAtomsScreenSummaryContent } from "./MultipleAtomsScreenSummaryContent.js";

export class MultipleAtomsScreenView extends LaserScreenView {
  public constructor(
    model: MultipleAtomsModel,
    lifetimeBroadeningProperty: TReadOnlyProperty<boolean>,
    options?: ScreenViewOptions,
  ) {
    super(model, lifetimeBroadeningProperty, {
      ...options,
      screenSummaryContent: new MultipleAtomsScreenSummaryContent(model),
    });
  }
}
