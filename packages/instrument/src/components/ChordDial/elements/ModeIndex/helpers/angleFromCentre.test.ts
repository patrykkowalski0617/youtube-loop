import { describe, expect, it } from "vitest";

import { angleFromCentre } from "./angleFromCentre";

const CENTRE = { x: 100, y: 100 };

describe("angleFromCentre", () => {
  it("reads straight up as the top of the dial", () => {
    expect(angleFromCentre(CENTRE, { x: 100, y: 20 })).toBe(0);
  });

  it("reads clockwise, so the right-hand side is a quarter turn", () => {
    expect(angleFromCentre(CENTRE, { x: 180, y: 100 })).toBe(90);
  });

  it("never reports a negative angle", () => {
    expect(angleFromCentre(CENTRE, { x: 20, y: 100 })).toBe(270);
  });
});
