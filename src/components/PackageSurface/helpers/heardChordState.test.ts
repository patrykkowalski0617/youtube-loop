import { describe, expect, it } from "vitest";

import { type ChordFamily, type HeardChord } from "@/core";

import { chordSoundOf } from "./chordSound";
import { heardChordState } from "./heardChordState";

const FAMILIES: ChordFamily[] = ["major", "minor", "diminished"];
const chordOf = (root: number, family: ChordFamily): HeardChord => ({
  root,
  family,
  seventh: "none",
});

describe("heardChordState", () => {
  it("writes down every chord so that the same chord is read back, in any key", () => {
    for (const tonic of [0, 3, 10])
      for (const family of FAMILIES)
        for (let root = 0; root < 12; root++) {
          const state = heardChordState(chordOf(root, family), tonic);
          expect(chordSoundOf(state)).toEqual({ root, family });
        }
  });

  it("stays in the key of the song when the chord belongs to it", () => {
    const keys = [0, 2, 4, 5, 7, 9].map((root) => {
      const family = [2, 4, 9].includes(root) ? "minor" : "major";
      return heardChordState(chordOf(root, family), 0).musicKey;
    });
    expect(new Set(keys).size).toBe(1);
  });

  it("gives the chord a shape to play", () => {
    expect(heardChordState(chordOf(0, "major"), 0).shape).not.toBeNull();
  });
});
