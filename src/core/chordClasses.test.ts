import { describe, expect, it } from "vitest";

import {
  areRelatives,
  CHORD_CLASSES,
  chordClassOf,
  chordOfClass,
  classOfChord,
  SILENT_CLASS,
} from "./chordClasses";

describe("chordClasses", () => {
  it("gives every triad a class of its own and back", () => {
    for (let state = 0; state < CHORD_CLASSES - 1; state++) {
      const chord = chordOfClass(state);
      expect(chord && classOfChord(chord)).toBe(state);
    }
    expect(chordOfClass(SILENT_CLASS)).toBeNull();
  });

  it("hears the triad under a seventh chord, and silence in no chord", () => {
    expect(chordClassOf("C:7")).toBe(chordClassOf("C:maj"));
    expect(chordClassOf("C:min7")).not.toBe(chordClassOf("C:maj"));
    expect(chordClassOf("N")).toBe(SILENT_CLASS);
  });

  it("knows relative chords in either order", () => {
    const [c, aMinor, cMinor] = [
      chordClassOf("C:maj"),
      chordClassOf("A:min"),
      chordClassOf("C:min"),
    ];
    expect(areRelatives(c, aMinor)).toBe(true);
    expect(areRelatives(aMinor, c)).toBe(true);
    expect(areRelatives(c, cMinor)).toBe(false);
    expect(areRelatives(chordClassOf("Eb:maj"), cMinor)).toBe(true);
  });
});
