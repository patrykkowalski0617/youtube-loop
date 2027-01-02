import { describe, expect, it } from "vitest";

import { itemAt } from "#utils";

import { getPianoKeys } from "./getPianoKeys";

const C_MAJOR_SEVENTH = {
  unifiedMusicKeysDataKey: "C",
  baseChordDataKey: "BaseChord1",
  guitarShapeDataKey: "M7",
  semitoneOffsetFromMajorRoot: 0,
} as const;

const OCTAVE = {
  state: C_MAJOR_SEVENTH,
  firstNoteId: "C-4",
  numberOfKeys: 12,
  showIntervals: false,
  showCandidates: false,
} as const;

type Params = Parameters<typeof getPianoKeys>[0];

const keysWith = (params: Partial<Params> = {}) => getPianoKeys({ ...OCTAVE, ...params });
const namesWhere = (test: (key: ReturnType<typeof getPianoKeys>[number]) => boolean, params = {}) =>
  keysWith(params)
    .filter(test)
    .map(({ keyName }) => keyName);

describe("getPianoKeys", () => {
  it("lays the keys out from the note it was given", () => {
    const keys = getPianoKeys({ ...OCTAVE, firstNoteId: "E-2", numberOfKeys: 3 });

    expect(keys.map(({ noteId }) => noteId)).toEqual(["E-2", "F-2", "F#-2"]);
    expect(keys.map(({ isWhite }) => isWhite)).toEqual([true, true, false]);
  });

  it("marks the notes of the shape, of the key and of the chord", () => {
    expect(namesWhere((key) => key.isShapeNote)).toEqual(["C", "E", "G", "B"]);
    expect(namesWhere((key) => key.isKeyNote)).toEqual(["C", "D", "E", "F", "G", "A", "B"]);
    expect(namesWhere((key) => key.isChordNote)).toEqual(expect.arrayContaining(["C", "E", "G"]));
  });

  it("warns about the note the chord avoids", () => {
    expect(namesWhere((key) => key.isAvoidNote)).toEqual(["F"]);
  });

  it("names only the notes that mean something here", () => {
    expect(keysWith().map(({ label }) => label)).toEqual([
      "C",
      null,
      "D",
      null,
      "E",
      "F",
      null,
      "G",
      null,
      "A",
      null,
      "B",
    ]);
  });

  it("writes intervals in place of names when asked to", () => {
    expect(itemAt(keysWith({ showIntervals: true }), 4).label).toBe("3");
  });

  it("names the notes the way the key does", () => {
    const keys = keysWith({ state: { ...C_MAJOR_SEVENTH, unifiedMusicKeysDataKey: "F" } });

    expect(itemAt(keys, 10)).toMatchObject({ keyName: "A#", noteName: "Bb" });
  });

  it("offers the notes of other shapes only when asked to", () => {
    expect(namesWhere((key) => key.isCandidate)).toEqual([]);
    expect(namesWhere((key) => key.isCandidate, { showCandidates: true })).toEqual(["F#"]);
  });

  it("paints the target notes it was given", () => {
    expect(namesWhere((key) => key.paint !== null, { targetNoteIndices: [1, 3] })).toEqual([
      "E",
      "B",
    ]);
  });

  it("is an unmarked keyboard without a chord", () => {
    const keys = keysWith({
      state: {
        unifiedMusicKeysDataKey: null,
        baseChordDataKey: null,
        guitarShapeDataKey: null,
        semitoneOffsetFromMajorRoot: null,
      },
    });

    expect(keys.every(({ label, isShapeNote }) => label === null && !isShapeNote)).toBe(true);
  });
});
