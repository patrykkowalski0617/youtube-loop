import { describe, expect, it } from "vitest";

import { knownDuration, markerLayout } from "./markerLayout";

const DURATION = 200;

describe("markerLayout", () => {
  it("places both ends and the range as a share of the duration", () => {
    expect(markerLayout(50, 150, DURATION)).toEqual({
      start: 25,
      end: 75,
      range: { left: 25, width: 50 },
    });
  });

  it("leaves out the range while only one end is set", () => {
    expect(markerLayout(50, null, DURATION)).toEqual({ start: 25, end: null, range: null });
    expect(markerLayout(null, 150, DURATION)).toEqual({ start: null, end: 75, range: null });
  });

  it("leaves out the range when the end does not follow the start", () => {
    expect(markerLayout(150, 50, DURATION).range).toBeNull();
    expect(markerLayout(50, 50, DURATION).range).toBeNull();
  });

  it("keeps markers on the bar for times outside the video", () => {
    expect(markerLayout(-10, 400, DURATION)).toEqual({
      start: 0,
      end: 100,
      range: { left: 0, width: 100 },
    });
  });
});

describe("knownDuration", () => {
  it("keeps a real duration", () => {
    expect(knownDuration(DURATION)).toBe(DURATION);
  });

  it("drops a missing, empty or endless duration", () => {
    expect(knownDuration(undefined)).toBeNull();
    expect(knownDuration(Number.NaN)).toBeNull();
    expect(knownDuration(0)).toBeNull();
    expect(knownDuration(Number.POSITIVE_INFINITY)).toBeNull();
  });
});
