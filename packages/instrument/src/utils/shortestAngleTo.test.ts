import { describe, expect, it } from "vitest";

import { shortestAngleTo } from "./shortestAngleTo";

describe("shortestAngleTo", () => {
  it("steps forward when the target is ahead", () => {
    expect(shortestAngleTo(0, 30)).toBe(30);
  });

  it("crosses the top forwards instead of going all the way back", () => {
    expect(shortestAngleTo(330, 0)).toBe(360);
  });

  it("crosses the top backwards instead of going all the way round", () => {
    expect(shortestAngleTo(0, 330)).toBe(-30);
  });

  it("keeps counting past a full turn so the motion stays continuous", () => {
    expect(shortestAngleTo(720, 30)).toBe(750);
  });

  it("stays put when it is already there", () => {
    expect(shortestAngleTo(150, 150)).toBe(150);
  });

  it("never travels more than half a turn", () => {
    for (let target = 0; target < 360; target += 30) {
      expect(Math.abs(shortestAngleTo(200, target) - 200)).toBeLessThanOrEqual(
        180,
      );
    }
  });
});
