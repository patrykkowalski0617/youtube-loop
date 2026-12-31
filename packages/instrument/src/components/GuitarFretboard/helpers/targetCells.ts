import type { SegmentRange } from "#types";
import {
  createTargetPainter,
  DEFAULT_TARGET_NOTE_INDICES,
  type TargetChoice,
} from "#utils";

import type { CellPaint, Paint } from "../types";
import { type BrickGridInput, computeBrickGrid } from "./computeBrickGrid";

export const getTargetPaint = (
  state: BrickGridInput & { customShapePitchClasses?: number[] | null },
  range: SegmentRange,
  targets: TargetChoice = DEFAULT_TARGET_NOTE_INDICES,
): Paint => {
  const paintOf = createTargetPainter(state, targets);
  const grid = computeBrickGrid(state, {
    customShapePitchClasses: state.customShapePitchClasses,
  });
  const paint = new Map<string, CellPaint>();
  for (const cell of grid.flat()) {
    const [, fret] = cell.coordinate;
    if (fret < range.start || fret >= range.end) continue;

    const painted = paintOf(cell);
    if (painted) paint.set(cell.coordinate.join("-"), painted);
  }

  return paint;
};
