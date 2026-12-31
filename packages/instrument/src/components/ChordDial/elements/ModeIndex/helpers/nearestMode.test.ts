import { describe, expect, it } from "vitest";

import { MODE_ORDER } from "#utils";

import { modeAngle, nearestMode } from "./nearestMode";

describe("modeAngle", () => {
  it("puts ionian at the top and the others a semitone apart", () => {
    expect(modeAngle("ionian")).toBe(0);
    expect(modeAngle("dorian")).toBe(60);
    expect(modeAngle("locrian")).toBe(330);
  });
});

describe("nearestMode", () => {
  it("picks the mode a click landed on", () => {
    expect(nearestMode(60, MODE_ORDER)).toBe("dorian");
  });

  it("snaps to the closest mode between two of them", () => {
    expect(nearestMode(50, MODE_ORDER)).toBe("dorian");
    expect(nearestMode(10, MODE_ORDER)).toBe("ionian");
  });

  it("wraps around the top instead of running the long way", () => {
    expect(nearestMode(338, MODE_ORDER)).toBe("locrian");
    expect(nearestMode(358, MODE_ORDER)).toBe("ionian");
  });

  it("only ever picks from the modes it was given", () => {
    const basic = MODE_ORDER.filter(
      (mode) => mode === "ionian" || mode === "aeolian",
    );

    expect(basic).toContain(nearestMode(120, basic));
    expect(basic).toContain(nearestMode(300, basic));
  });
});
