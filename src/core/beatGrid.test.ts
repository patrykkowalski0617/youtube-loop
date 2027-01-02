import { describe, expect, it } from "vitest";

import { evenGrid, evenTimes } from "@/testing/songs";

import {
  barredGrid,
  beatsPerBar,
  dividedBeats,
  nearestIndex,
  normalizeGrid,
  snappedTime,
  withMark,
} from "./beatGrid";

describe("beat grid", () => {
  it("finds the nearest beat", () => {
    expect(nearestIndex([0, 1, 2], 1.4)).toBe(1);
    expect(nearestIndex([0, 1, 2], 99)).toBe(2);
    expect(nearestIndex([], 1)).toBe(-1);
  });

  it("divides beats evenly and keeps the last one", () => {
    expect(dividedBeats([0, 1, 3], 2)).toEqual([0, 0.5, 1, 2, 3]);
  });

  it("snaps a time to a beat, or leaves it without a grid", () => {
    expect(snappedTime(evenGrid(8, 0.5), 0.7)).toBe(0.5);
    expect(snappedTime(null, 0.7)).toBe(0.7);
  });

  it.each([2, 3, 4])("counts %i beats in a bar", (perBar) => {
    expect(beatsPerBar(evenGrid(24, 0.5, perBar))).toBe(perBar);
  });

  it("starts bars at any beat, also counted backwards", () => {
    expect(barredGrid(evenTimes(8, 1), 1, 4).downbeats).toEqual([1, 5]);
    expect(barredGrid(evenTimes(8, 1), -3, 4).downbeats).toEqual([1, 5]);
  });
});

describe("normalizeGrid", () => {
  it("restores a stored grid with what was heard", () => {
    const mark = { version: 1, phrase: 2, rows: [0, 4], likely: [[1], [2, 3]] };
    const grid = withMark(evenGrid(4, 1), mark);
    expect(normalizeGrid(JSON.parse(JSON.stringify(grid)))).toEqual(grid);
  });

  it("sorts beats and drops what is not a time", () => {
    expect(normalizeGrid({ beats: [2, "x", 1, -1, null], downbeats: 5 })).toEqual({
      beats: [1, 2],
      downbeats: [],
    });
  });

  it("drops a damaged mark but keeps the beats", () => {
    expect(normalizeGrid({ beats: [1, 2], downbeats: [1], heard: { version: "1" } })).toEqual({
      beats: [1, 2],
      downbeats: [1],
    });
    expect(
      normalizeGrid({
        beats: [1, 2],
        downbeats: [],
        heard: { version: 1, phrase: 0, rows: [], likely: [["x"]] },
      })?.heard,
    ).toEqual({ version: 1, phrase: 0, rows: [] });
  });

  it.each([null, "grid", {}, { beats: [1] }])("rejects %j", (raw) => {
    expect(normalizeGrid(raw)).toBeNull();
  });
});
