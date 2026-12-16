/**
 * MultipleAtomsScreenSummaryContent.ts
 *
 * Accessible screen summary for the Multiple Atoms screen.
 */
import { LasersScreenSummaryContent } from "../../common/view/LasersScreenSummaryContent.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { MultipleAtomsModel } from "../model/MultipleAtomsModel.js";

export class MultipleAtomsScreenSummaryContent extends LasersScreenSummaryContent {
  public constructor(model: MultipleAtomsModel) {
    super(model, StringManager.getInstance().getMultipleAtomsA11yStrings());
  }
}
