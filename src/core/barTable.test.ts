import { describe, expect, it } from "vitest";

import { evenGrid, evenTimes } from "@/testing/songs";

import { barAt, type BarRow, barRows, chordBars, hasHalves, tableGrid } from "./barTable";
import { type FretPoint } from "./types";

const point = (time: number, chord = "C"): FretPoint => ({
  id: `p${time}`,
  time,
  state: { musicKey: "C", baseChordKey: chord, mode: "ionian", shape: null, range: null },
});
const indexes = (rows: BarRow[]): (number | null)[][] =>
  rows.map((row) => row.map((bar) => bar?.index ?? null));

describe("tableGrid", () => {
  it("makes a grid of the chords when no beats are known", () => {
    expect(tableGrid(null, [point(1), { id: "x", time: 2, state: null }])).toEqual({
      beats: [1],
      downbeats: [1],
    });
    expect(tableGrid(null, [])).toBeNull();
    const grid = evenGrid(8, 1);
    expect(tableGrid(grid, [point(1)])).toBe(grid);
  });
});

describe("hasHalves", () => {
  it("needs more beats than bars", () => {
    expect(hasHalves(evenGrid(8, 1))).toBe(true);
    expect(hasHalves({ beats: [1, 2], downbeats: [1, 2] })).toBe(false);
  });
});

describe("chordBars", () => {
  const bars = chordBars(evenGrid(16, 1), [point(0), point(3.7, "F"), point(6, "G")]);

  it("counts a chord struck just before the bar into that bar", () => {
    expect(bars[1]?.start).toBe(3.7);
    expect(bars[1]?.chords.map(({ time }) => time)).toEqual([3.7, 6]);
  });

  it("marks a bar where the last chord only sounds on", () => {
    expect(bars[2]).toMatchObject({ held: true, start: 8 });
    expect(bars[2]?.chords.map(({ time }) => time)).toEqual([6]);
  });
});

describe("barRows", () => {
  const grid = evenGrid(48, 1);
  const bars = chordBars(
    grid,
    evenTimes(12, 4).map((time) => point(time)),
  );

  it("lays bars out in rows of the chosen length", () => {
    expect(indexes(barRows(grid, bars, 4, []))).toEqual([
      [0, 1, 2, 3],
      [4, 5, 6, 7],
      [8, 9, 10, 11],
    ]);
  });

  it("starts rows where the phrase was heard, leaving room before it", () => {
    const heard = { ...grid, heard: { version: 1, phrase: 8, rows: [] } };
    expect(indexes(barRows(heard, bars, 8, []))[0]).toEqual([
      null,
      null,
      null,
      null,
      null,
      null,
      0,
      1,
    ]);
  });

  it("starts a row at a bar chosen by hand", () => {
    expect(indexes(barRows(grid, bars, 4, [20])).map(([first]) => first)).toContain(5);
  });

  it("follows the rows that were heard when the length is automatic", () => {
    const heard = { ...grid, heard: { version: 1, phrase: 0, rows: [0, 24] } };
    expect(indexes(barRows(heard, bars, "auto", [])).map(([first]) => first)).toEqual([0, 6]);
  });

  it("leaves out rows before the first chord", () => {
    const late = chordBars(grid, [point(20)]);
    expect(indexes(barRows(grid, late, 4, []))[0]).toContain(5);
  });
});

describe("barAt", () => {
  it("finds the bar that sounds at a time", () => {
    const bars = chordBars(evenGrid(16, 1), []);
    expect([-1, 0, 3.9, 4, 99].map((time) => barAt(bars, time))).toEqual([-1, 0, 0, 1, 3]);
  });
});
