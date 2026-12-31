import { describe, it, expect } from "vitest";

import type { FretboardCoordinate, SharpNoteName } from "#data";
import type { NoteBufferPayload } from "#components/GuitarFretboard/types";

import { targetCellsFrom } from "./targetCells";

type GeneratedShape = NoteBufferPayload["grid"][number][number];

const cell = (
  sharpNoteName: SharpNoteName,
  isShapeNote: boolean,
  coordinate: FretboardCoordinate,
): GeneratedShape => ({
  sharpNoteName,
  flatNoteName: "C",
  octaveNumber: 4,
  isEnharmonic: false,
  noteId: `${sharpNoteName}-4`,
  isShapeNote,
  isAvoidNote: false,
  intervalName: null,
  keyIntervalName: null,
  isInKeyTonality: false,
  isAvailableShapeNote: false,
  coordinate,
});

describe("targetCellsFrom()", () => {
  const range = { start: 0, end: 5 };
  const targetNames = new Set(["C", "E", "G"]);
  const nextShapeNames = new Set(["C", "E"]);

  const grid: GeneratedShape[][] = [
    [cell("C", true, [0, 2]), cell("C", true, [0, 9])],
    [cell("E", false, [1, 3])],
    [cell("G", false, [2, 4])],
    [cell("D", true, [3, 1])],
  ];

  const result = targetCellsFrom(grid, targetNames, nextShapeNames, range);

  it("includes a targeted note that is lit in the current shape", () => {
    expect(result.has("0-2")).toBe(true);
  });

  it("includes a targeted note that is in the next shape but not lit now", () => {
    expect(result.has("1-3")).toBe(true);
  });

  it("excludes a targeted note that is neither lit nor in the next shape", () => {
    expect(result.has("2-4")).toBe(false);
  });

  it("excludes a targeted note outside the range", () => {
    expect(result.has("0-9")).toBe(false);
  });

  it("excludes a note that is not targeted", () => {
    expect(result.has("3-1")).toBe(false);
  });

  it("returns nothing when there are no targets", () => {
    expect(targetCellsFrom(grid, new Set(), nextShapeNames, range).size).toBe(
      0,
    );
  });
});
