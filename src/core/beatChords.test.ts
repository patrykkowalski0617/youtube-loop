import { describe, expect, it } from "vitest";

import { evenGrid, oddsOf, SONG_DICTIONARY } from "@/testing/songs";

import { chordsOnBeats } from "./beatChords";

const BEAT = 0.5;
const PROGRESSION = ["C:maj", "A:min", "F:maj", "G:maj"];
const ROOTS = [0, 9, 5, 7];
const TIMES_ROUND = 3;
const song = Array.from({ length: TIMES_ROUND }, () => PROGRESSION).flat();
const grid = evenGrid(song.length * 4 + 1, BEAT);

describe("chordsOnBeats", () => {
  it("hears a progression that changes with the bars", () => {
    const odds = oddsOf(song.map((label) => ({ label, seconds: 4 * BEAT })));
    const chords = chordsOnBeats(grid, [], odds, SONG_DICTIONARY);
    expect(chords.map(({ chord }) => chord.root)).toEqual(song.map((_, i) => ROOTS[i % 4]));
    expect(chords.map(({ start }) => start)).toEqual(grid.downbeats.slice(0, song.length));
  });

  it("starts a chord where it was struck, when that is close to the beat", () => {
    const odds = oddsOf(song.map((label) => ({ label, seconds: 4 * BEAT })));
    const attacks = [
      { time: 1.97, strength: 0.9 },
      { time: 2.03, strength: 0.3 },
      { time: 4.2, strength: 1 },
    ];
    const starts = chordsOnBeats(grid, attacks, odds, SONG_DICTIONARY).map(({ start }) => start);
    expect(starts.slice(0, 3)).toEqual([0, 1.97, 4]);
  });

  it("says nothing where no chord sounds", () => {
    const odds = oddsOf([{ label: "N", seconds: 24 }]);
    expect(chordsOnBeats(grid, [], odds, SONG_DICTIONARY)).toEqual([]);
  });
});
