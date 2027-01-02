import { describe, expect, it } from "vitest";

import { BASE_CHORDS, type BaseChordDataKey } from "@patryk/instrument/theory";

import { chordFamilyOf } from "./chordFamilies";

describe("chordFamilyOf", () => {
  it.each([
    ["BaseChord1", "major"],
    ["BaseChord2", "minor"],
    ["BaseChord5", "major"],
    ["BaseChord7", "diminished"],
  ] as const)("%s is %s", (key, family) => {
    expect(chordFamilyOf(key)).toBe(family);
  });

  it("knows the family of every chord in the table", () => {
    const keys = Object.keys(BASE_CHORDS) as BaseChordDataKey[];
    expect(keys.filter((key) => chordFamilyOf(key) === undefined)).toEqual([]);
  });
});
