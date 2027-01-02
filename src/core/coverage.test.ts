import { describe, expect, it } from "vitest";

import { coveredFromStart, mergedRanges } from "./coverage";

describe("mergedRanges", () => {
  it("joins ranges that overlap or nearly touch, in any order", () => {
    const ranges = [
      { start: 20, end: 30 },
      { start: 0, end: 10 },
      { start: 10.5, end: 15 },
      { start: 5, end: 8 },
    ];
    expect(mergedRanges(ranges)).toEqual([
      { start: 0, end: 15 },
      { start: 20, end: 30 },
    ]);
  });

  it("does not change the ranges it was given", () => {
    const first = { start: 0, end: 10 };
    mergedRanges([first, { start: 5, end: 20 }]);
    expect(first.end).toBe(10);
  });
});

describe("coveredFromStart", () => {
  it("counts only what is covered from the beginning", () => {
    expect(
      coveredFromStart([
        { start: 0.5, end: 10 },
        { start: 30, end: 40 },
      ]),
    ).toBe(10);
    expect(coveredFromStart([{ start: 30, end: 40 }])).toBe(0);
    expect(coveredFromStart([])).toBe(0);
  });
});
