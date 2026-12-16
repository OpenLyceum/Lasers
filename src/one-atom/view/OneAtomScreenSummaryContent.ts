/**
 * OneAtomScreenSummaryContent.ts
 *
 * Accessible screen summary for the One Atom screen.
 */
import { LasersScreenSummaryContent } from "../../common/view/LasersScreenSummaryContent.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { OneAtomModel } from "../model/OneAtomModel.js";

export class OneAtomScreenSummaryContent extends LasersScreenSummaryContent {
  public constructor(model: OneAtomModel) {
    super(model, StringManager.getInstance().getOneAtomA11yStrings());
  }
}
