import { describe, expect, it } from "vitest";

import { indexOfLargest, likeliestPath } from "./likeliestPath";

const gains = (...rows: number[][]): Float64Array[] => rows.map((row) => Float64Array.from(row));

describe("indexOfLargest", () => {
  it("finds the first of the largest values", () => {
    expect(indexOfLargest([-3, -1, -2])).toBe(1);
    expect(indexOfLargest([2, 5, 5])).toBe(1);
    expect(indexOfLargest([])).toBe(0);
  });
});

describe("likeliestPath", () => {
  const song = gains([2, 0], [2, 0], [0, 3], [0, 3]);

  it("changes state where the gain is worth the cost", () => {
    expect(likeliestPath(song, (best) => best - 1)).toEqual([0, 0, 1, 1]);
  });

  it("stays when a change costs more than it brings", () => {
    expect(likeliestPath(song, (best) => best - 10)).toEqual([1, 1, 1, 1]);
  });

  it("changes at the step where that is cheap", () => {
    const unclear = gains([2, 0], [0, 0], [0, 0], [0, 2]);
    expect(likeliestPath(unclear, (best, step) => best - (step === 2 ? 0.5 : 5))).toEqual([
      0, 0, 1, 1,
    ]);
  });

  it("is empty for nothing", () => {
    expect(likeliestPath([], (best) => best)).toEqual([]);
  });
});
