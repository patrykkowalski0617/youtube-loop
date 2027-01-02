import { describe, expect, it } from "vitest";

import { NOTES_SHARP, _4  } from "#data";

import { numberOfFrets, STRINGS_CONFIG } from "../constants";
import { computeBrickGrid, type BrickGridInput } from "./computeBrickGrid";
import type { GeneratedShape } from "./generateShapeGrid";

const majorSeventhInC: BrickGridInput = {
  unifiedMusicKeysDataKey: "C",
  baseChordDataKey: "BaseChord1",
  guitarShapeDataKey: "M7",
  semitoneOffsetFromMajorRoot: 0,
};

const shapeNoteNames = (grid: GeneratedShape[][]): string[] => {
  const names = new Set(
    grid.flat().flatMap((note) => (note.isShapeNote ? [note.sharpNoteName] : [])),
  );

  return NOTES_SHARP.filter((name) => names.has(name));
};

const anyShapeNote = (grid: GeneratedShape[][]) =>
  grid.flat().some((note) => note.isShapeNote);

describe("computeBrickGrid", () => {
  it("covers the whole neck, whatever the brick holds", () => {
    const grid = computeBrickGrid(majorSeventhInC);

    expect(grid).toHaveLength(STRINGS_CONFIG.length);
    for (const row of grid) expect(row).toHaveLength(numberOfFrets);
  });

  it("marks every place the brick's shape sounds", () => {
    expect(shapeNoteNames(computeBrickGrid(majorSeventhInC))).toEqual([
      "C",
      "E",
      "G",
      "B",
    ]);
  });

  it("carries the shape into the brick's own key", () => {
    expect(
      shapeNoteNames(
        computeBrickGrid({ ...majorSeventhInC, unifiedMusicKeysDataKey: "A" }),
      ),
    ).toEqual(["C#", "E", "G#", "A"]);
  });

  it("moves the shape off the root by the degree the brick sits on", () => {
    expect(
      shapeNoteNames(
        computeBrickGrid({ ...majorSeventhInC, semitoneOffsetFromMajorRoot: _4 }),
      ),
    ).toEqual(["C", "E", "F", "A"]);
  });

  it("reads the root degree as a real position, not as a missing one", () => {
    expect(
      anyShapeNote(
        computeBrickGrid({ ...majorSeventhInC, semitoneOffsetFromMajorRoot: 0 }),
      ),
    ).toBe(true);
  });

  it("leaves the neck blank when the brick is missing a selection", () => {
    const incomplete: Partial<BrickGridInput>[] = [
      { unifiedMusicKeysDataKey: null },
      { baseChordDataKey: null },
      { guitarShapeDataKey: null },
      { semitoneOffsetFromMajorRoot: null },
    ];

    for (const missing of incomplete)
      expect(anyShapeNote(computeBrickGrid({ ...majorSeventhInC, ...missing }))).toBe(
        false,
      );
  });

  it("still draws the full neck when the brick is incomplete", () => {
    const grid = computeBrickGrid({
      ...majorSeventhInC,
      guitarShapeDataKey: null,
    });

    expect(grid).toHaveLength(STRINGS_CONFIG.length);
    expect(grid[0]).toHaveLength(numberOfFrets);
    expect(grid[0]?.[0]?.noteId).toBe(STRINGS_CONFIG[0].firstNoteNoteId);
  });

  it("names the intervals of the shape it marked, and nothing else", () => {
    const grid = computeBrickGrid(majorSeventhInC);
    const root = grid.flat().find((note) => note.sharpNoteName === "C")!;
    const outside = grid.flat().find((note) => note.sharpNoteName === "C#")!;

    expect(root.intervalName).toBe("1");
    expect(outside.intervalName).toBeNull();
  });

  it("keeps the key's own scale marked apart from the brick's shape", () => {
    const grid = computeBrickGrid(majorSeventhInC);
    const inKey = grid.flat().find((note) => note.sharpNoteName === "D")!;

    expect(inKey.isShapeNote).toBe(false);
    expect(inKey.isInKeyTonality).toBe(true);
  });
});
