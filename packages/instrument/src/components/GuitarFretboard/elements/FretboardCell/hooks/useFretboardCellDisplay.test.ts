import { beforeEach, describe, expect, it } from "vitest";

import { act, renderHook } from "@testing-library/react";

import type { GeneratedShape } from "#components/GuitarFretboard/hooks";
import { fretboardEventSpies } from "#test/fretboardEventSpies";
import {
  FretboardHarness,
  resetFretboardHarness,
  useFretboardHarness,
} from "#test/fretboardHarness";

import { useFretboardCellDisplay } from "./useFretboardCellDisplay";

const makeNote = (overrides: Partial<GeneratedShape> = {}): GeneratedShape => ({
  sharpNoteName: "C",
  flatNoteName: "C",
  octaveNumber: 4,
  isEnharmonic: false,
  noteId: "C-4",
  isShapeNote: true,
  isAvoidNote: false,
  intervalName: "M3",
  keyIntervalName: "M3",
  isInKeyTonality: false,
  isAvailableShapeNote: false,
  coordinate: [0, 2],
  ...overrides,
});

const render = (noteObject: GeneratedShape, isInRange = true) =>
  renderHook(() => useFretboardCellDisplay(noteObject, isInRange), {
    wrapper: FretboardHarness,
  });

const spies = fretboardEventSpies();

describe("useFretboardCellDisplay()", () => {
  beforeEach(() => {
    spies.onNoteHover.mockClear();
    resetFretboardHarness();
    useFretboardHarness.setState({ events: spies });
  });

  describe("isShapeCell", () => {
    it("counts a shape note inside the range", () => {
      expect(render(makeNote()).result.current.isShapeCell).toBe(true);
    });

    it("does not count a shape note outside the range", () => {
      expect(render(makeNote(), false).result.current.isShapeCell).toBe(false);
    });
  });

  describe("isEnableCandidate", () => {
    it("offers a non-shape note that belongs to the key", () => {
      const note = makeNote({ isShapeNote: false, isInKeyTonality: true });

      expect(render(note).result.current.isEnableCandidate).toBe(true);
    });

    it("offers nothing while the board is not editable", () => {
      useFretboardHarness.setState({ editable: false });
      const note = makeNote({ isShapeNote: false, isInKeyTonality: true });

      expect(render(note).result.current.isEnableCandidate).toBe(false);
      expect(render(note).result.current.buildActive).toBe(false);
    });

    it("offers nothing for a note already in the shape", () => {
      expect(render(makeNote()).result.current.isEnableCandidate).toBe(false);
    });
  });

  describe("noteChromatic", () => {
    it("is the note's index in the chromatic scale", () => {
      expect(render(makeNote({ sharpNoteName: "D" })).result.current.noteChromatic).toBe(2);
    });

    it("is null for a cell with no note name", () => {
      const note = makeNote({ sharpNoteName: null as never });

      expect(render(note).result.current.noteChromatic).toBeNull();
    });
  });

  describe("hover handlers", () => {
    it("reports the hovered note on mouse enter", () => {
      const { result } = render(makeNote());
      act(() => {
        result.current.handleMouseEnter();
      });
      expect(spies.onNoteHover).toHaveBeenLastCalledWith("C-4");
    });

    it("reports no hovered note on mouse leave", () => {
      const { result } = render(makeNote());
      act(() => {
        result.current.handleMouseLeave();
      });
      expect(spies.onNoteHover).toHaveBeenLastCalledWith(null);
    });
  });
});
