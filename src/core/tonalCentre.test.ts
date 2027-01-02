import { describe, expect, it } from "vitest";

import { centreAt, type SoundingChord, tonalCentres } from "./tonalCentre";

const NOTES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const BAR = 2;
const TIMES = 8;

const chordsOf = (names: string[]): SoundingChord[] =>
  names.map((name, i) => ({
    start: i * BAR,
    end: (i + 1) * BAR,
    root: NOTES.indexOf(name.replace("m", "")),
    family: name.endsWith("m") ? "minor" : "major",
  }));

const repeated = (loop: string, times = TIMES): string[] =>
  Array.from({ length: times }, () => loop.split(" ")).flat();

function centresOf(names: string[], rowLength = 4) {
  const chords = chordsOf(names);
  const rowStarts = chords.filter((_, i) => i % rowLength === 0).map(({ start }) => start);
  return tonalCentres({ chords, rowStarts, barSeconds: BAR });
}

const namesOf = (names: string[], rowLength?: number): string[] =>
  centresOf(names, rowLength).map(({ centre }) => `${NOTES[centre.tonic]} ${centre.mode}`);

describe("tonalCentres", () => {
  it.each([
    ["C Am F G", "C ionian"],
    ["Am F C G", "A aeolian"],
    ["E Bm D A", "E mixolydian"],
    ["Dm G Dm G", "D dorian"],
    ["Em F Em F", "E phrygian"],
  ])("hears %s as %s", (loop, centre) => {
    expect(namesOf(repeated(loop))).toEqual([centre]);
  });

  it.each([
    ["E A", "E ionian"],
    ["E", "E ionian"],
    ["Am Em", "A aeolian"],
    ["Am", "A aeolian"],
  ])("takes the more popular scale when %s fits many", (loop, centre) => {
    expect(namesOf(repeated(loop))).toEqual([centre]);
  });

  it("keeps a minor key when its dominant is major", () => {
    expect(namesOf(repeated("Bbm Gb Ebm F"))).toEqual(["Bb aeolian"]);
  });

  it("hears the minor key a major dominant leads to, even when rows open elsewhere", () => {
    expect(namesOf(repeated("Ebm Db Bbm F Gb Db F F"), 8)).toEqual(["Bb aeolian"]);
  });

  it("never chooses a minor key whose own chord is not played", () => {
    expect(namesOf(repeated("E Bm"), 8)).toEqual(["E mixolydian"]);
    expect(namesOf(repeated("E D A"), 3)).toEqual(["E mixolydian"]);
  });

  it("keeps a major key with a borrowed major chord", () => {
    expect(namesOf(repeated("G B C Cm"))).toEqual(["G ionian"]);
    expect(namesOf(repeated("C E F G"))).toEqual(["C ionian"]);
    expect(namesOf(repeated("F A Dm Bb C F"), 6)).toEqual(["F ionian"]);
  });

  it("does not change the key for a passing chord", () => {
    const song = [...repeated("C Am F G", 4), ..."C E Am D".split(" "), ...repeated("C Am F G", 4)];
    expect(namesOf(song)).toEqual(["C ionian"]);
  });

  it("changes the key when a part of the song settles in another one", () => {
    const song = [...repeated("C Am F G"), ...repeated("Eb Cm Ab Bb")];
    const spans = centresOf(song);
    expect(namesOf(song)).toEqual(["C ionian", "Eb ionian"]);
    expect(spans[1]?.start).toBe(TIMES * 4 * BAR);
    expect(centreAt(spans, 0)).toBe(spans[0]);
    expect(centreAt(spans, TIMES * 5 * BAR)).toBe(spans[1]);
  });

  it("finds nothing without chords", () => {
    expect(tonalCentres({ chords: [], rowStarts: [], barSeconds: BAR })).toEqual([]);
    expect(centreAt([], 0)).toBeNull();
  });
});
