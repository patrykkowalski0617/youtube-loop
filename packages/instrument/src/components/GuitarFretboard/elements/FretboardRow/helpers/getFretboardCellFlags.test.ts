import { describe, expect, it } from "vitest";

import type { GeneratedShape } from "#components/GuitarFretboard/hooks";

import { getFretboardCellFlags } from "./getFretboardCellFlags";

const makeNote = (overrides: Partial<GeneratedShape> = {}): GeneratedShape => ({
  sharpNoteName: "C",
  flatNoteName: "C",
  octaveNumber: 4,
  isEnharmonic: false,
  noteId: "C-4",
  isShapeNote: false,
  isAvoidNote: false,
  intervalName: null,
  keyIntervalName: null,
  isInKeyTonality: false,
  isAvailableShapeNote: false,
  coordinate: [0, 0],
  ...overrides,
});

const baseParams = {
  noteObject: makeNote(),
  stringIndex: 0,
  fretIndex: 3,
  range: { start: 0, end: 5 },
  playableChordCellKeys: new Set<string>(),
  duplicateNoteId: null,
  hiddenFingeringKeys: new Set<string>(),
};

describe("getFretboardCellFlags()", () => {
  describe("isDuplicateNoteId", () => {
    const shapeNote = makeNote({ isShapeNote: true, noteId: "C-4" });

    it("should be true for an in-range shape note matching the duplicate id", () => {
      const flags = getFretboardCellFlags({
        ...baseParams,
        noteObject: shapeNote,
        duplicateNoteId: "C-4",
      });
      expect(flags.isDuplicateNoteId).toBe(true);
    });

    it("should be false when the note is outside the range", () => {
      const flags = getFretboardCellFlags({
        ...baseParams,
        noteObject: shapeNote,
        fretIndex: 9,
        duplicateNoteId: "C-4",
      });
      expect(flags.isDuplicateNoteId).toBe(false);
    });

    it("should be false when the note is not a shape note", () => {
      const flags = getFretboardCellFlags({
        ...baseParams,
        noteObject: makeNote({ isShapeNote: false, noteId: "C-4" }),
        duplicateNoteId: "C-4",
      });
      expect(flags.isDuplicateNoteId).toBe(false);
    });

    it("should be false when the id does not match", () => {
      const flags = getFretboardCellFlags({
        ...baseParams,
        noteObject: shapeNote,
        duplicateNoteId: "D-4",
      });
      expect(flags.isDuplicateNoteId).toBe(false);
    });
  });
});
