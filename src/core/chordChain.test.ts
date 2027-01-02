import { describe, expect, it } from "vitest";

import { oddsOf, SONG_DICTIONARY } from "@/testing/songs";

import { chordsHeard, labelScores } from "./chordChain";

const ODDS = oddsOf([
  { label: "C:maj", seconds: 2 },
  { label: "N", seconds: 1 },
  { label: "A:min", seconds: 2 },
]);
const attack = (time: number, strength = 1) => ({ time, strength });

describe("labelScores", () => {
  it("is highest for the chord that sounds in that time", () => {
    const scores = [...labelScores({ start: 3.2, end: 4 }, ODDS, SONG_DICTIONARY)];
    expect(SONG_DICTIONARY.labels[scores.indexOf(Math.max(...scores))]).toBe("A:min");
  });
});

describe("chordsHeard", () => {
  it("changes chords at attacks and leaves silence out", () => {
    const chords = chordsHeard(
      [attack(1), attack(2), attack(3), attack(4)],
      5,
      ODDS,
      SONG_DICTIONARY,
    );
    expect(chords.map(({ start, end, chord }) => [start, end, chord.root])).toEqual([
      [0, 2, 0],
      [3, 5, 9],
    ]);
  });

  it("cannot change a chord where nothing was struck", () => {
    const chords = chordsHeard([], 5, ODDS, SONG_DICTIONARY);
    expect(chords.length).toBeLessThanOrEqual(1);
  });

  it("joins a chord too short to be meant to the one before", () => {
    const odds = oddsOf([
      { label: "C:maj", seconds: 2 },
      { label: "G:maj", seconds: 0.2 },
      { label: "C:maj", seconds: 2 },
    ]);
    const chords = chordsHeard([attack(2), attack(2.2)], 4.2, odds, SONG_DICTIONARY);
    expect(chords.map(({ start, end, chord }) => [start, end, chord.root])).toEqual([[0, 4.2, 0]]);
  });
});
