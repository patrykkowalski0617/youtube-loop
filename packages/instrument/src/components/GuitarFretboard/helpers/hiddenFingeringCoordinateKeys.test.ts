import { describe, expect, it } from "vitest";

import { BASE_CHORDS, type FretboardCoordinate, GUITAR_SHAPES, UNIFIED_MUSIC_KEYS } from "#data";
import { numberOfFrets, stringIndexes } from "../constants";
import { generateShapeGrid } from "./generateShapeGrid";
import { hiddenFingeringCoordinateKeys } from "./hiddenFingeringCoordinateKeys";

const grid = generateShapeGrid({
  baseChord: BASE_CHORDS.BaseChord1,
  guitarShape: GUITAR_SHAPES.M7,
  keyOffset: UNIFIED_MUSIC_KEYS.C.semitonOffsetFromC,
  semitoneOffsetFromMajorRoot: 0,
});

const key = ([stringIndex, fret]: FretboardCoordinate) =>
  `${stringIndex}-${fret}`;

const shapeCells = () => grid.flat().filter((cell) => cell.isShapeNote);

describe("hiddenFingeringCoordinateKeys", () => {
  it("still hides the unselected alternate fingerings", () => {
    const wholeNeck = hiddenFingeringCoordinateKeys(
      grid,
      0,
      numberOfFrets - 1,
      stringIndexes,
      0,
    );
    const byNoteId = new Map<string, FretboardCoordinate[]>();
    for (const cell of shapeCells()) {
      byNoteId.set(cell.noteId, [
        ...(byNoteId.get(cell.noteId) ?? []),
        cell.coordinate,
      ]);
    }

    const duplicated = [...byNoteId.values()].filter(
      (coordinates) => coordinates.length > 1,
    );
    expect(duplicated.length).toBeGreaterThan(0);
    for (const coordinates of duplicated) {
      const shown = coordinates.filter(
        (coordinate) => !wholeNeck.has(key(coordinate)),
      );
      expect(shown).toHaveLength(1);
    }
  });

  it("switches which position survives when the variant changes", () => {
    const first = hiddenFingeringCoordinateKeys(
      grid,
      0,
      numberOfFrets - 1,
      stringIndexes,
      0,
    );
    const second = hiddenFingeringCoordinateKeys(
      grid,
      0,
      numberOfFrets - 1,
      stringIndexes,
      1,
    );

    expect(first).not.toEqual(second);
  });
});
