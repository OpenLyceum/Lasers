import type { ScreenViewOptions } from "scenerystack/sim";
import { LaserScreenView } from "../../common/view/LaserScreenView.js";
import type { MultipleAtomsModel } from "../model/MultipleAtomsModel.js";
import { MultipleAtomsScreenSummaryContent } from "./MultipleAtomsScreenSummaryContent.js";

export class MultipleAtomsScreenView extends LaserScreenView {
  public constructor(model: MultipleAtomsModel, options?: ScreenViewOptions) {
    super(model, {
      ...options,
      screenSummaryContent: new MultipleAtomsScreenSummaryContent(model),
    });
  }
}
