import { describe, expect, it } from "vitest";

import { evenGrid } from "@/testing/songs";

import { rowStartTimes } from "./rowStartTimes";

const grid = { ...evenGrid(64, 1), heard: { version: 1, phrase: 0, rows: [0, 32] } };

describe("rowStartTimes", () => {
  it("gives the rows that were heard until one is chosen by hand", () => {
    expect(rowStartTimes(grid, [], [])).toEqual([0, 32]);
    expect(rowStartTimes(evenGrid(64, 1), [], [])).toEqual([]);
  });

  it("starts a row at every bar chosen by hand", () => {
    const state = { musicKey: "C", baseChordKey: "C", mode: "ionian", shape: null, range: null };
    const points = [{ id: "p", time: 0, state }];
    expect(rowStartTimes(grid, points, [20])).toContain(20);
  });
});
