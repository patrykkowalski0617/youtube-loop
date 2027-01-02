import { beforeEach, describe, expect, it } from "vitest";

import { renderHook } from "@testing-library/react";

import {
  resetFretboardHarness,
  setHarnessShape,
  useFretboardHarness,
} from "#test/fretboardHarness";
import { itemAt } from "#utils";
import { numberOfFrets, STRINGS_CONFIG } from "../constants";

import { useGeneratedShape } from "./useGeneratedShape";

const useHarnessShape = () =>
  useGeneratedShape(
    useFretboardHarness((s) => s.state),
    true,
  );

const selectCMajorSeventh = () => {
  setHarnessShape({
    unifiedMusicKeysDataKey: "C",
    baseChordDataKey: "BaseChord1",
    guitarShapeDataKey: "M7",
    semitoneOffsetFromMajorRoot: 0,
  });
};

describe("useGeneratedShape()", () => {
  beforeEach(resetFretboardHarness);

  it("should always lay out a grid of every string and fret", () => {
    const { result } = renderHook(useHarnessShape);
    expect(result.current).toHaveLength(STRINGS_CONFIG.length);
    result.current.forEach((row) => {
      expect(row).toHaveLength(numberOfFrets);
    });
  });

  it("should tag each cell with its own coordinate", () => {
    const { result } = renderHook(useHarnessShape);
    result.current.forEach((row, stringIndex) => {
      row.forEach((cell, fretIndex) => {
        expect(cell.coordinate).toEqual([stringIndex, fretIndex]);
      });
    });
  });

  it("should open each string on its configured note", () => {
    const { result } = renderHook(useHarnessShape);
    result.current.forEach((row, stringIndex) => {
      expect(itemAt(row, 0).sharpNoteName).toBe(
        itemAt(STRINGS_CONFIG, stringIndex).firstNoteSharpNoteName,
      );
    });
  });

  describe("without a complete selection", () => {
    it("should mark no cell as a shape note", () => {
      const { result } = renderHook(useHarnessShape);
      const anyShapeNote = result.current.flat().some((cell) => cell.isShapeNote);
      expect(anyShapeNote).toBe(false);
    });

    it("should anchor the open string note id to the configuration", () => {
      const { result } = renderHook(useHarnessShape);
      result.current.forEach((row, stringIndex) => {
        expect(itemAt(row, 0).noteId).toBe(itemAt(STRINGS_CONFIG, stringIndex).firstNoteNoteId);
      });
    });
  });

  describe("isAvoidNote", () => {
    it("should be false for every cell when no selection is active", () => {
      const { result } = renderHook(useHarnessShape);
      expect(result.current.flat().some((cell) => cell.isAvoidNote)).toBe(false);
    });

    it("should be false for all shape notes when the chord has no avoid notes", () => {
      setHarnessShape({
        unifiedMusicKeysDataKey: "C",
        baseChordDataKey: "BaseChord4",
        guitarShapeDataKey: "lydian",
        semitoneOffsetFromMajorRoot: 5,
      });
      const { result } = renderHook(useHarnessShape);
      const avoidShapeNotes = result.current
        .flat()
        .filter((cell) => cell.isShapeNote && cell.isAvoidNote);
      expect(avoidShapeNotes).toHaveLength(0);
    });

    it("should mark shape notes on the avoid interval as isAvoidNote", () => {
      setHarnessShape({
        unifiedMusicKeysDataKey: "C",
        baseChordDataKey: "BaseChord1",
        guitarShapeDataKey: "ionian",
        semitoneOffsetFromMajorRoot: 0,
      });
      const { result } = renderHook(useHarnessShape);
      const avoidNotes = result.current.flat().filter((cell) => cell.isAvoidNote);
      expect(avoidNotes.length).toBeGreaterThan(0);
      avoidNotes.forEach((cell) => {
        expect(cell.intervalName).toBe("11");
      });
    });

    it("should only set isAvoidNote on shape notes, never on non-shape notes", () => {
      setHarnessShape({
        unifiedMusicKeysDataKey: "C",
        baseChordDataKey: "BaseChord1",
        guitarShapeDataKey: "ionian",
        semitoneOffsetFromMajorRoot: 0,
      });
      const { result } = renderHook(useHarnessShape);
      const nonShapeAvoidNotes = result.current
        .flat()
        .filter((cell) => !cell.isShapeNote && cell.isAvoidNote);
      expect(nonShapeAvoidNotes).toHaveLength(0);
    });
  });

  describe("with a complete selection", () => {
    beforeEach(() => {
      selectCMajorSeventh();
    });

    it("should mark at least one cell as a shape note", () => {
      const { result } = renderHook(useHarnessShape);
      const anyShapeNote = result.current.flat().some((cell) => cell.isShapeNote);
      expect(anyShapeNote).toBe(true);
    });

    it("should only name an interval on shape notes", () => {
      const { result } = renderHook(useHarnessShape);
      result.current
        .flat()
        .filter((cell) => cell.intervalName !== null)
        .forEach((cell) => {
          expect(cell.isShapeNote).toBe(true);
        });
    });

    it("should keep the open string note anchored", () => {
      const { result } = renderHook(useHarnessShape);
      result.current.forEach((row, stringIndex) => {
        expect(itemAt(row, 0).sharpNoteName).toBe(
          itemAt(STRINGS_CONFIG, stringIndex).firstNoteSharpNoteName,
        );
      });
    });
  });
});
