import { describe, expect, it } from "vitest";

import type { FretboardCoordinate } from "#data";

import { computeBrickGrid } from "./computeBrickGrid";
import type { GeneratedShape } from "./generateShapeGrid";
import { duplicateShapeNoteIds } from "./duplicateShapeNoteIds";

interface Cell {
  noteId: string;
  isShapeNote: boolean;
  coordinate: FretboardCoordinate;
}

const gridOf = (rows: Cell[][]): GeneratedShape[][] =>
  rows as unknown as GeneratedShape[][];

const cell = (
  noteId: string,
  coordinate: FretboardCoordinate,
  isShapeNote = true,
): Cell => ({ noteId, coordinate, isShapeNote });

describe("duplicateShapeNoteIds", () => {
  it("finds nothing when every note in the window sounds a different pitch", () => {
    const grid = gridOf([
      [cell("E-4", [0, 0]), cell("G-4", [0, 3])],
      [cell("B-3", [1, 0]), cell("D-4", [1, 3])],
    ]);

    expect(duplicateShapeNoteIds(grid, 0, 5)).toEqual([]);
  });

  it("reports a pitch the window offers on two different strings", () => {
    const grid = gridOf([
      [cell("E-4", [0, 0])],
      [cell("E-4", [1, 5])],
    ]);

    expect(duplicateShapeNoteIds(grid, 0, 5)).toEqual(["E-4"]);
  });

  it("reports a pitch once however many places it turns up in", () => {
    const grid = gridOf([
      [cell("E-4", [0, 0])],
      [cell("E-4", [1, 5])],
      [cell("E-4", [2, 9])],
    ]);

    expect(duplicateShapeNoteIds(grid, 0, 9)).toEqual(["E-4"]);
  });

  it("ignores notes that are not part of the shape", () => {
    const grid = gridOf([
      [cell("E-4", [0, 0])],
      [cell("E-4", [1, 5], false)],
    ]);

    expect(duplicateShapeNoteIds(grid, 0, 5)).toEqual([]);
  });

  it("ignores a second position that falls outside the window", () => {
    const grid = gridOf([
      [cell("E-4", [0, 0])],
      [cell("E-4", [1, 5])],
    ]);

    expect(duplicateShapeNoteIds(grid, 0, 4)).toEqual([]);
  });

  it("counts both ends of the window as inside it", () => {
    const grid = gridOf([
      [cell("E-4", [0, 3])],
      [cell("E-4", [1, 8])],
    ]);

    expect(duplicateShapeNoteIds(grid, 3, 8)).toEqual(["E-4"]);
  });

  it("lists a pitch when its repeat turns up, not where it was first seen", () => {
    const grid = gridOf([
      [cell("G-4", [0, 3]), cell("A-4", [0, 5])],
      [cell("A-4", [1, 10]), cell("G-4", [1, 8])],
    ]);

    expect(duplicateShapeNoteIds(grid, 0, 12)).toEqual(["A-4", "G-4"]);
  });

  it("separates two positions of the same note name in different octaves", () => {
    const grid = gridOf([
      [cell("E-4", [0, 0])],
      [cell("E-3", [1, 5])],
    ]);

    expect(duplicateShapeNoteIds(grid, 0, 5)).toEqual([]);
  });

  it("catches the alternate fingering a real five-fret window offers", () => {
    const grid = computeBrickGrid({
      unifiedMusicKeysDataKey: "C",
      baseChordDataKey: "BaseChord1",
      guitarShapeDataKey: "M7",
      semitoneOffsetFromMajorRoot: 0,
    });

    expect(duplicateShapeNoteIds(grid, 5, 9)).toEqual(["E-4"]);
    expect(duplicateShapeNoteIds(grid, 7, 11)).toEqual([]);
  });
});
