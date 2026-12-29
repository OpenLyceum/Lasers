import type { TReadOnlyProperty } from "scenerystack/axon";
import type { ScreenViewOptions } from "scenerystack/sim";
import { LaserScreenView } from "../../common/view/LaserScreenView.js";
import type { OneAtomModel } from "../model/OneAtomModel.js";
import { OneAtomScreenSummaryContent } from "./OneAtomScreenSummaryContent.js";

export class OneAtomScreenView extends LaserScreenView {
  public constructor(
    model: OneAtomModel,
    lifetimeBroadeningProperty: TReadOnlyProperty<boolean>,
    options?: ScreenViewOptions,
  ) {
    super(model, lifetimeBroadeningProperty, {
      ...options,
      screenSummaryContent: new OneAtomScreenSummaryContent(model),
    });
  }
}
