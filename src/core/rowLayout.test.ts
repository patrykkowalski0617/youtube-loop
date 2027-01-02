import { describe, expect, it } from "vitest";

import { evenTimes, timedChord } from "@/testing/songs";

import { namedBars, rowStarts, rowStartsWith } from "./rowLayout";

const LOOP = ["C", "Am", "F", "G"];
const barsOf = (names: string[]) => names.map((name) => ({ name, held: false }));
const QUIET: number[] = [];

describe("namedBars", () => {
  it("names a bar by every chord in it, also one held from before", () => {
    const chords = [timedChord(0, 3, 0), timedChord(3, 4, 7), timedChord(4, 8, 9, "minor")];
    expect(namedBars([0, 2, 4, 6], chords)).toEqual([
      { name: "0major", held: false },
      { name: "0major/7major", held: false },
      { name: "9minor", held: false },
      { name: "9minor", held: true },
    ]);
  });
});

describe("rowStarts", () => {
  it("cuts a song of repeated four bars into rows of equal length", () => {
    const starts = rowStarts(barsOf(evenTimes(16, 1).map((i) => LOOP[i % 4] ?? "")), QUIET);
    expect(starts[0]).toBe(0);
    starts.forEach((start) => {
      expect(start % 4).toBe(0);
    });
  });

  it("starts a row where the sound clearly changes", () => {
    const names = evenTimes(22, 1).map((i) => `chord ${i}`);
    const change = names.map((_, bar) => (bar === 6 || bar === 14 ? 1 : 0));
    expect(rowStarts(barsOf(names), change)).toEqual(expect.arrayContaining([0, 6, 14]));
  });

  it("covers every bar with rows of at most eight", () => {
    const starts = [...rowStarts(barsOf(evenTimes(21, 1).map(String)), QUIET), 21];
    starts.slice(1).forEach((start, i) => {
      expect(start - (starts[i] ?? 0)).toBeLessThanOrEqual(8);
    });
  });
});

describe("rowStartsWith", () => {
  it("always keeps a start chosen by hand", () => {
    const bars = barsOf(evenTimes(24, 1).map((i) => LOOP[i % 4] ?? ""));
    for (const chosen of [1, 5, 11])
      expect(rowStartsWith(bars, [0, 8, 16], [chosen])).toContain(chosen);
  });
});
