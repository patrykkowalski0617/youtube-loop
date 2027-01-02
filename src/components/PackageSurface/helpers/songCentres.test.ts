import { describe, expect, it } from "vitest";

import { type BeatGrid, type ChordFamily, type FretPoint } from "@/core";

import { heardChordState } from "./heardChordState";
import { songCentres, songKeyAt } from "./songCentres";

const BAR = 4;
const TIMES = 8;
const LOOP: [number, ChordFamily][] = [
  [7, "major"],
  [4, "minor"],
  [0, "major"],
  [9, "minor"],
];
const CHORDS = Array.from({ length: TIMES }, () => LOOP).flat();
const beats = Array.from({ length: CHORDS.length * BAR + 1 }, (_, i) => i);
const grid: BeatGrid = { beats, downbeats: beats.filter((time) => time % BAR === 0) };
const points: FretPoint[] = CHORDS.map(([root, family], i) => ({
  id: String(i),
  time: i * BAR,
  state: heardChordState({ root, family, seventh: "none" }, 0),
}));

describe("songCentres", () => {
  it("hears the key anew once the start of the sequence is corrected", () => {
    const rows = (first: number): number[] => grid.downbeats.filter((_, i) => i % 4 === first);
    const misheard: BeatGrid = { ...grid, heard: { version: 1, rows: rows(2), phrase: 4 } };
    expect(songKeyAt(songCentres(points, misheard), 0)).toBe("C");
    expect(songKeyAt(songCentres(points, misheard, [0]), 0)).toBe("G");
  });
});
