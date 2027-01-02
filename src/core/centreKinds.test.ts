import { describe, expect, it } from "vitest";

import { CENTRE_KINDS } from "./centreKinds";

describe("CENTRE_KINDS", () => {
  it("has every mode on every tonic once", () => {
    const names = CENTRE_KINDS.map(({ centre }) => `${centre.tonic} ${centre.mode}`);
    expect(new Set(names).size).toBe(6 * 12);
  });

  it("shares the notes of its relative major", () => {
    const notesOf = (tonic: number, scale: number[]): number[] =>
      scale.map((note) => (note + tonic) % 12).sort((a, b) => a - b);
    for (const { centre, tonic, scale } of CENTRE_KINDS) {
      const major = CENTRE_KINDS.find(
        (kind) => kind.centre.mode === "ionian" && kind.tonic === centre.relativeMajor,
      );
      expect(notesOf(tonic, scale)).toEqual(notesOf(centre.relativeMajor, major?.scale ?? []));
    }
  });

  it("rests on a major or a minor chord, as the mode has it", () => {
    const homes = new Map(CENTRE_KINDS.map(({ centre, home }) => [centre.mode, home]));
    expect(Object.fromEntries(homes)).toEqual({
      ionian: "major",
      aeolian: "minor",
      mixolydian: "major",
      dorian: "minor",
      lydian: "major",
      phrygian: "minor",
    });
  });
});
