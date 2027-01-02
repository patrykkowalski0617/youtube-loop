import { describe, expect, it } from "vitest";

import { classRow, classRows } from "@/testing/songs";

import { likeliestOnBars } from "./barChain";

const BARS = { phase: 0, perBar: 8, perBeat: 2 };
const TRUST = 1;
const held = (state: number, slots: number): number[] => new Array<number>(slots).fill(state);

describe("likeliestOnBars", () => {
  it("follows clear chords that change with the bars", () => {
    const song = [...held(0, 8), ...held(5, 8), ...held(7, 8)];
    expect(likeliestOnBars(classRows(song), BARS, TRUST)).toEqual(song);
  });

  it("ignores a moment that sounds like another chord", () => {
    const rows = classRows(held(0, 16));
    rows[5] = classRow(7);
    expect(likeliestOnBars(rows, BARS, TRUST)).toEqual(held(0, 16));
  });

  it("moves an unclear change to the start of the bar", () => {
    const rows = classRows([...held(0, 7), ...held(5, 9)]);
    rows[7] = classRow(5, 1);
    expect(likeliestOnBars(rows, BARS, TRUST).indexOf(5)).toBe(8);
  });

  it("has no path through nothing", () => {
    expect(likeliestOnBars([], BARS, TRUST)).toEqual([]);
  });
});
