import { describe, expect, it } from "vitest";

import { itemAt } from "#utils";

import { getLobedOutline } from "./getLobedOutline";

const PLATE = {
  lobeAngles: [0],
  plateRadius: 0.3,
  orbitRadius: 0.3,
  lobeRadius: 0.1,
  softness: 0.01,
  samples: 360,
};

const reachOf = ([x, y]: readonly [number, number]) => Math.hypot(x - 50, y - 50);

const reachAt = (degrees: number, plate = PLATE) =>
  reachOf(itemAt(getLobedOutline(plate), degrees));

describe("getLobedOutline", () => {
  it("draws as many points as it was asked for", () => {
    expect(getLobedOutline({ ...PLATE, samples: 12 })).toHaveLength(12);
  });

  it("follows the plate away from the lobe", () => {
    expect(reachAt(180)).toBeCloseTo(30, 1);
  });

  it("bulges out over the lobe, as far as the lobe reaches", () => {
    expect(reachAt(0)).toBeCloseTo(40, 0);
  });

  it("counts the angles clockwise from the top", () => {
    const [x, y] = itemAt(getLobedOutline({ ...PLATE, lobeAngles: [90] }), 90);

    expect(x).toBeCloseTo(90, 0);
    expect(y).toBeCloseTo(50, 5);
  });

  it("is the same on both sides of a lobe", () => {
    expect(reachAt(20)).toBeCloseTo(reachAt(340), 5);
  });

  it("joins the lobe to the plate more gently the softer it is", () => {
    const joint = 19;

    expect(reachAt(joint, { ...PLATE, softness: 0.08 })).toBeGreaterThan(reachAt(joint));
  });
});
