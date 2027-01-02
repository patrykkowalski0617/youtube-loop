import type {
  BaseChordDataKey,
  GuitarShapeDataKey,
  SharpNoteName,
  UnifiedMusicKeysDataKey,
} from "#data";

import { calculateMatrixData } from "./calculateMatrixData";
import { itemAt } from "./itemAt";

export const resolveTargetSharpNoteNames = (
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey,
  baseChordDataKey: BaseChordDataKey,
  guitarShapeDataKey: GuitarShapeDataKey,
  semitoneOffsetFromMajorRoot: number,
  targetNoteIndices: number[],
): SharpNoteName[] => {
  const data = calculateMatrixData(
    unifiedMusicKeysDataKey,
    baseChordDataKey,
    guitarShapeDataKey,
    semitoneOffsetFromMajorRoot,
  );

  return data.chordNoteIndices
    .filter((_, position) => targetNoteIndices.includes(position))
    .map((i) => itemAt(data.sharpNoteNames, i));
};
