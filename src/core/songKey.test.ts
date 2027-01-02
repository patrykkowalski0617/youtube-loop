import { describe, expect, it } from "vitest";

import { timedChord } from "@/testing/songs";

import { majorTonicOf } from "./songKey";

const song = (chords: [number, "major" | "minor"][]) =>
  chords.map(([root, family], i) => timedChord(i, i + 1, root, family));

describe("majorTonicOf", () => {
  it("finds the key of a progression in C major", () => {
    expect(
      majorTonicOf(
        song([
          [0, "major"],
          [5, "major"],
          [7, "major"],
          [0, "major"],
        ]),
      ),
    ).toBe(0);
  });

  it("names a minor key by its relative major", () => {
    expect(
      majorTonicOf(
        song([
          [9, "minor"],
          [2, "minor"],
          [4, "minor"],
          [9, "minor"],
        ]),
      ),
    ).toBe(0);
  });

  it("moves with the song", () => {
    for (let shift = 0; shift < 12; shift++) {
      const chords = song([
        [shift, "major"],
        [(shift + 5) % 12, "major"],
        [(shift + 7) % 12, "major"],
      ]);
      expect(majorTonicOf([...chords, timedChord(3, 5, shift)])).toBe(shift);
    }
  });
});
