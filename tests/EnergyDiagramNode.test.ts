import { BooleanProperty, ReadOnlyProperty } from "scenerystack/axon";
import { Color, LinearGradient, type Node, Rectangle } from "scenerystack/scenery";
import { describe, expect, it } from "vitest";
import { LaserModel } from "../src/common/model/LaserModel.js";
import { EnergyDiagramNode } from "../src/common/view/EnergyDiagramNode.js";
import lasersQueryParameters from "../src/preferences/lasersQueryParameters.js";

/** Opacity of each level line a little off its centre: larger for a wider, blurrier line. */
function blur(diagram: Node): number[] {
  return diagram
    .getSubtreeNodes()
    .filter((node): node is Rectangle => node instanceof Rectangle && node.fill instanceof LinearGradient)
    .map((band) => {
      const { stops } = band.fill as LinearGradient;
      const stop = stops[Math.floor(stops.length / 2) - 2];
      const color = stop?.color;
      const value = color instanceof ReadOnlyProperty ? color.value : color;
      return value instanceof Color ? value.alpha : Number.NaN;
    });
}

describe("lifetime broadening preference", () => {
  it("is on by default", () => {
    expect(lasersQueryParameters.lifetimeBroadening).toBe(true);
  });

  it("blurs short-lived levels only while it is on", () => {
    const model = new LaserModel(true);
    const broadeningProperty = new BooleanProperty(true);
    const diagram = new EnergyDiagramNode(model, [], broadeningProperty);
    model.middleLifetimeProperty.value = model.middleLifetimeProperty.range.max;
    model.highLifetimeProperty.value = model.highLifetimeProperty.range.max;
    const sharp = blur(diagram);
    expect(sharp).toHaveLength(2);

    model.middleLifetimeProperty.value = model.middleLifetimeProperty.range.min;
    model.highLifetimeProperty.value = model.highLifetimeProperty.range.min;
    blur(diagram).forEach((alpha, level) => {
      expect(alpha).toBeGreaterThan(sharp[level] ?? 1);
    });

    broadeningProperty.value = false;
    expect(blur(diagram)).toEqual(sharp);
  });
});
