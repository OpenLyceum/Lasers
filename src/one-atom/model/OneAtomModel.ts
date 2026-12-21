import { LaserModel, type LaserModelOptions } from "../../common/model/LaserModel.js";
export class OneAtomModel extends LaserModel {
  public constructor(options?: LaserModelOptions) {
    super(false, undefined, options);
  }
}
