import { describe, expect, it } from "vitest";

import { meanAround, windowMean } from "./windowMean";

describe("meanAround", () => {
  it("averages what lies within reach and stops at the ends", () => {
    const mean = meanAround([1, 2, 3, 4, 10], 1);
    expect([0, 2, 4].map(mean)).toEqual([1.5, 3, 7]);
  });
});

describe("windowMean", () => {
  it("leaves an even row as it is", () => {
    expect(windowMean(new Array<number>(100).fill(3))(50)).toBe(3);
  });
});
