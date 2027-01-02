import { describe, expect, it } from "vitest";

import { BASE_CHORDS, GUITAR_SHAPES } from "#data";

import { createNoteClassifier, type NoteClassifierParams } from "./createNoteClassifier";

const OCTAVE = Array.from({ length: 12 }, (_, pitchClass) => pitchClass);

const IN_C: NoteClassifierParams = {
  baseChord: BASE_CHORDS.BaseChord1,
  guitarShape: GUITAR_SHAPES.M7,
  keyOffset: 0,
  semitoneOffsetFromMajorRoot: 0,
};

const pitchesOf = (
  mark: "isShapeNote" | "isAvoidNote" | "isInKeyTonality" | "isAvailableShapeNote",
  params: Partial<NoteClassifierParams> = {},
) => {
  const classify = createNoteClassifier({ ...IN_C, ...params });
  return OCTAVE.filter((pitchClass) => classify(pitchClass)[mark]);
};

describe("createNoteClassifier", () => {
  it("finds the notes of the shape and of the key", () => {
    expect(pitchesOf("isShapeNote")).toEqual([0, 4, 7, 11]);
    expect(pitchesOf("isInKeyTonality")).toEqual([0, 2, 4, 5, 7, 9, 11]);
  });

  it("moves both with the key", () => {
    expect(pitchesOf("isShapeNote", { keyOffset: 7 })).toEqual([2, 6, 7, 11]);
    expect(pitchesOf("isInKeyTonality", { keyOffset: 7 })).toEqual([0, 2, 4, 6, 7, 9, 11]);
  });

  it("lets a shape edited by hand replace the one from the table", () => {
    expect(pitchesOf("isShapeNote", { customShapePitchClasses: [1, 2] })).toEqual([1, 2]);
  });

  it("warns about the avoid note only where the note is shown", () => {
    expect(pitchesOf("isAvoidNote")).toEqual([5]);
    expect(pitchesOf("isAvoidNote", { baseChord: BASE_CHORDS.BaseChord5 })).toEqual([0]);
  });

  it("names intervals from the chord, not from the shape", () => {
    const classify = createNoteClassifier({ ...IN_C, semitoneOffsetFromMajorRoot: 5 });

    expect(classify(5)).toMatchObject({ isShapeNote: true, intervalName: "11" });
  });

  it("keeps the interval of a note outside the shape apart", () => {
    expect(createNoteClassifier(IN_C)(2)).toMatchObject({
      intervalName: null,
      keyIntervalName: "9",
    });
  });

  it("knows which notes other shapes could add", () => {
    expect(pitchesOf("isAvailableShapeNote")).toEqual([]);
    expect(pitchesOf("isAvailableShapeNote", { availableShapePitchClasses: new Set([6]) })).toEqual(
      [6],
    );
  });
});
