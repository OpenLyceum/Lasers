import { LaserModel, type LaserModelOptions } from "../../common/model/LaserModel.js";
export class MultipleAtomsModel extends LaserModel {
  public constructor(options?: LaserModelOptions) {
    super(true, undefined, options);
  }
}
