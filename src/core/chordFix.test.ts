import { describe, expect, it } from "vitest";

import { chordsInBar, similarBars, withChordInBars } from "./chordFix";
import { isCorrected, withDetectedPoints } from "./detectedPoints";
import { type BeatGrid, type FretboardState, type FretPoint } from "./types";

const BEATS_PER_BAR = 4;
const BARS = 8;
const LAST_BAR = 7;
const LOOP = ["E", "A", "E", "A", "E", "A", "E", "A"];

const stateOf = (baseChordKey: string): FretboardState => ({
  musicKey: "C",
  baseChordKey,
  mode: "ionian",
  shape: null,
  range: null,
});

const grid: BeatGrid = {
  beats: Array.from({ length: BARS * BEATS_PER_BAR }, (_, i) => i),
  downbeats: Array.from({ length: BARS }, (_, i) => i * BEATS_PER_BAR),
};

const songOf = (names: string[]): FretPoint[] =>
  withDetectedPoints(
    [],
    names.flatMap((name, i) =>
      name === names[i - 1] ? [] : [{ time: i * BEATS_PER_BAR, state: stateOf(name) }],
    ),
  );

const table = (points: FretPoint[]): string[] =>
  grid.downbeats.map((_, i) =>
    chordsInBar(grid, points, i, "whole")
      .map(({ state }) => state?.baseChordKey)
      .join("/"),
  );

describe("similarBars", () => {
  it("finds the same bar between the same neighbours", () => {
    expect(similarBars(grid, songOf(LOOP), 2, "second", isCorrected)).toEqual([0, 4, 6]);
  });

  it("leaves out a bar with a different neighbour", () => {
    const points = songOf(["E", "A", "E", "B", "E", "B", "E", "D"]);
    expect(similarBars(grid, points, 4, "whole", isCorrected)).toEqual([]);
  });

  it("leaves out bars already corrected by hand", () => {
    const fixed = withChordInBars(grid, songOf(LOOP), [4], "whole", stateOf("E"));
    expect(similarBars(grid, fixed, 2, "whole", isCorrected)).toEqual([0, 6]);
  });
});

describe("withChordInBars", () => {
  it("changes the second half of every given bar", () => {
    const fixed = withChordInBars(grid, songOf(LOOP), [0, 2], "second", stateOf("Bm"));
    expect(table(fixed)).toEqual(["E/Bm", "A", "E/Bm", "A", "E", "A", "E", "A"]);
  });

  it("brings the old chord back after the changed part", () => {
    const points = songOf(["E", "E", "E", "A", "A", "A", "A", "A"]);
    const whole = withChordInBars(grid, points, [1], "whole", stateOf("B"));
    const half = withChordInBars(grid, points, [1], "first", stateOf("B"));
    expect(table(whole).slice(0, 4)).toEqual(["E", "B", "E", "A"]);
    expect(table(half)[1]).toBe("B/E");
  });

  it("changes the last bar without adding a chord after it", () => {
    const fixed = withChordInBars(grid, songOf(LOOP), [LAST_BAR], "whole", stateOf("D"));
    expect(table(fixed).at(-1)).toBe("D");
    expect(fixed).toHaveLength(BARS);
  });

  it("survives a new search even when many bars were changed at once", () => {
    const heard = songOf(LOOP);
    const fixed = withChordInBars(grid, heard, [0, 2, 4, 6], "second", stateOf("Bm"));
    const detected = heard.flatMap(({ time, state }) => (state ? [{ time, state }] : []));
    expect(table(withDetectedPoints(fixed, detected))).toEqual(table(fixed));
    expect(fixed.filter(isCorrected)).toHaveLength(4);
  });
});
