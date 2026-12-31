import { describe, expect, it } from "vitest";

import { pairByNearest } from "./pairByNearest";

describe("pairByNearest", () => {
  it("leaves every position that exists in both sets alone", () => {
    const paired = pairByNearest([0, 4, 7], [0, 4, 7]);

    expect([...paired]).toEqual([
      [0, 0],
      [4, 4],
      [7, 7],
    ]);
  });

  it("moves only the position that changed", () => {
    const paired = pairByNearest([0, 4, 7, 11], [0, 4, 7, 10]);

    expect(paired.get(11)).toBe(10);
    expect(paired.get(0)).toBe(0);
    expect(paired.get(4)).toBe(4);
    expect(paired.get(7)).toBe(7);
  });

  it("measures the distance across the top of the dial", () => {
    const paired = pairByNearest([11], [0, 6]);

    expect(paired.get(11)).toBe(0);
  });

  it("gives each target to one chip only", () => {
    const paired = pairByNearest([0, 1, 2], [0, 1, 2]);

    expect(new Set(paired.values()).size).toBe(3);
  });
});
