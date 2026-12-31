import type { SegmentRange } from "#types";
import { DEFAULT_TARGET_NOTE_INDICES, resolveTargetSharpNoteNames } from "#utils";

import type { CellPaint, NoteBufferPayload, Paint } from "../types";
import { type BrickGridInput, computeBrickGrid } from "./computeBrickGrid";

type Grid = NoteBufferPayload["grid"];

const TARGET: CellPaint = { tone: "target" };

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

export const getTargetPaint = (
  state: BrickGridInput & { customShapePitchClasses?: number[] | null },
  range: SegmentRange,
  targetNoteIndices: number[] = DEFAULT_TARGET_NOTE_INDICES,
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

  const names = new Set<string>(
    resolveTargetSharpNoteNames(
      unifiedMusicKeysDataKey,
      baseChordDataKey,
      guitarShapeDataKey,
      semitoneOffsetFromMajorRoot,
      targetNoteIndices,
    ),
  );
  const grid = computeBrickGrid(state, { customShapePitchClasses });
  const cells = targetCellsFrom(grid, names, new Set(), range);

  return new Map([...cells].map((key) => [key, TARGET]));
};
