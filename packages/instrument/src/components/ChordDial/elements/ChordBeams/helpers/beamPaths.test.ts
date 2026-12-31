import { describe, expect, it } from "vitest";

import { conePath, polar, shadowPoints, slotAngle, toRadians } from "./beamPaths";

const QUARTER_TURN = 90;

describe("slotAngle", () => {
  it("puts the first slot at the top of the dial", () => {
    expect(slotAngle(0)).toBeCloseTo(toRadians(-QUARTER_TURN));
  });

  it("runs clockwise, so a quarter turn lands on the right", () => {
    expect(slotAngle(QUARTER_TURN)).toBeCloseTo(0);
  });
});

describe("polar", () => {
  it("reads the top of the dial as straight up", () => {
    expect(polar(100, slotAngle(0))).toEqual({ x: 0, y: -100 });
  });

  it("keeps the radius whatever the angle", () => {
    const point = polar(100, slotAngle(37));

    expect(Math.hypot(point.x, point.y)).toBeCloseTo(100, 1);
  });
});

describe("conePath", () => {
  it("draws a closed wedge", () => {
    const path = conePath(slotAngle(0), toRadians(15), 50, 200);

    expect(path.startsWith("M")).toBe(true);
    expect(path.endsWith("Z")).toBe(true);
  });

  it("closes its far end with an arc, so the beam follows the dial", () => {
    expect(conePath(slotAngle(0), toRadians(15), 50, 200)).toContain("A200 200");
  });

  it("widens from the source towards the target", () => {
    const narrow = conePath(slotAngle(0), toRadians(5), 50, 200);
    const wide = conePath(slotAngle(0), toRadians(25), 50, 200);

    expect(narrow).not.toBe(wide);
  });
});

describe("shadowPoints", () => {
  it("starts where the blocker's tangents touch it, not at its centre", () => {
    const [first] = shadowPoints(slotAngle(0), 100, 40, 300)
      .split(" ")
      .map((pair) => pair.split(",").map(Number));

    expect(Math.hypot(first[0], first[1])).toBeCloseTo(
      Math.sqrt(100 * 100 - 40 * 40),
      1,
    );
  });

  it("reaches out to the far edge it was given", () => {
    const points = shadowPoints(slotAngle(0), 100, 40, 300)
      .split(" ")
      .map((pair) => pair.split(",").map(Number));
    const furthest = Math.max(...points.map(([x, y]) => Math.hypot(x, y)));

    expect(furthest).toBeCloseTo(300, 0);
  });

  it("widens the shadow as the blocker grows", () => {
    const small = shadowPoints(slotAngle(0), 100, 20, 300);
    const large = shadowPoints(slotAngle(0), 100, 60, 300);

    expect(small).not.toBe(large);
  });
});
