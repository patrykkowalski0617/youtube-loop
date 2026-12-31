import { type BaseChordDataKey, NOTES_SHARP, type SharpNoteName } from "#data";
import type { SegmentRange } from "#types";
import {
  calculateMatrixData,
  DEFAULT_TARGET_NOTE_INDICES,
  getNoteRole,
  mod12,
  resolveTargetSharpNoteNames,
} from "#utils";

import type { CellPaint, NoteBufferPayload, Paint } from "../types";
import { type BrickGridInput, computeBrickGrid } from "./computeBrickGrid";

type Grid = NoteBufferPayload["grid"];

const NO_PAINT: Paint = new Map();

export const targetCellsFrom = (
  currentGrid: Grid,
  targetNames: ReadonlySet<string>,
  nextShapeNames: ReadonlySet<string>,
  range: SegmentRange,
): ReadonlySet<string> => {
  if (targetNames.size === 0) return new Set();

  const cells = new Set<string>();
  for (const row of currentGrid) {
    for (const cell of row) {
      const name = cell.sharpNoteName;
      if (name === null || !targetNames.has(name)) continue;

      const [stringIndex, fretIndex] = cell.coordinate;
      if (fretIndex < range.start || fretIndex >= range.end) continue;

      if (nextShapeNames.has(name) || cell.isShapeNote) {
        cells.add(`${stringIndex}-${fretIndex}`);
      }
    }
  }

  return cells;
};

const scaleCellsFrom = (
  grid: Grid,
  range: SegmentRange,
): ReadonlySet<string> =>
  new Set(
    grid
      .flat()
      .filter(
        ({ coordinate: [, fret], isShapeNote, isInKeyTonality }) =>
          (isShapeNote || isInKeyTonality) &&
          fret >= range.start &&
          fret < range.end,
      )
      .map(({ coordinate }) => coordinate.join("-")),
  );

const chromaticOf = (name: SharpNoteName): number =>
  (NOTES_SHARP as readonly string[]).indexOf(name);

const targetPaintOf = (
  baseChordDataKey: BaseChordDataKey,
  rootName: SharpNoteName,
  name: SharpNoteName,
): CellPaint => ({
  tone: "target",
  role: getNoteRole(
    baseChordDataKey,
    mod12(chromaticOf(name) - chromaticOf(rootName)),
  ),
});

export const getTargetPaint = (
  state: BrickGridInput & { customShapePitchClasses?: number[] | null },
  range: SegmentRange,
  targetNoteIndices: number[] | "all" = DEFAULT_TARGET_NOTE_INDICES,
): Paint => {
  const {
    unifiedMusicKeysDataKey,
    baseChordDataKey,
    guitarShapeDataKey,
    semitoneOffsetFromMajorRoot,
    customShapePitchClasses,
  } = state;
  if (
    !unifiedMusicKeysDataKey ||
    !baseChordDataKey ||
    !guitarShapeDataKey ||
    semitoneOffsetFromMajorRoot === null
  )
    return NO_PAINT;

  const rootName = calculateMatrixData(
    unifiedMusicKeysDataKey,
    baseChordDataKey,
    guitarShapeDataKey,
    semitoneOffsetFromMajorRoot,
  ).sharpNoteNames[0];
  const grid = computeBrickGrid(state, { customShapePitchClasses });
  const cells =
    targetNoteIndices === "all"
      ? scaleCellsFrom(grid, range)
      : targetCellsFrom(
          grid,
          new Set<string>(
            resolveTargetSharpNoteNames(
              unifiedMusicKeysDataKey,
              baseChordDataKey,
              guitarShapeDataKey,
              semitoneOffsetFromMajorRoot,
              targetNoteIndices,
            ),
          ),
          new Set(),
          range,
        );
  const paint = new Map<string, CellPaint>();
  for (const cell of grid.flat()) {
    const key = cell.coordinate.join("-");
    if (rootName && cell.sharpNoteName && cells.has(key))
      paint.set(
        key,
        targetPaintOf(baseChordDataKey, rootName, cell.sharpNoteName),
      );
  }

  return paint;
};
