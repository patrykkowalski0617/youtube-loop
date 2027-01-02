import { describe, expect, it } from "vitest";

import { chordNamed, isSameChord } from "./chordNames";

describe("chordNamed", () => {
  it.each([
    ["C:maj", { root: 0, family: "major", seventh: "none" }],
    ["Bb:min7", { root: 10, family: "minor", seventh: "minor" }],
    ["F#:dim", { root: 6, family: "diminished", seventh: "none" }],
    ["Cb:maj7", { root: 11, family: "major", seventh: "major" }],
    ["G:maj/3", { root: 7, family: "major", seventh: "none" }],
  ])("reads %s", (label, chord) => {
    expect(chordNamed(label)).toEqual(chord);
  });

  it.each(["N", "", "C", "C:other", "X:maj"])("finds no chord in %j", (label) => {
    expect(chordNamed(label)).toBeNull();
  });
});

describe("isSameChord", () => {
  it("compares root, family and seventh", () => {
    const chord = { root: 0, family: "major", seventh: "none" } as const;
    expect(isSameChord(chord, { ...chord })).toBe(true);
    expect(isSameChord(chord, { ...chord, root: 1 })).toBe(false);
    expect(isSameChord(chord, { ...chord, family: "minor" })).toBe(false);
    expect(isSameChord(chord, { ...chord, seventh: "minor" })).toBe(false);
  });
});
