import {
  type BaseChordDataKey,
  type GuitarShapeDataKey,
  NOTES_SHARP,
  type UnifiedMusicKeysDataKey,
} from "#data";

import { calculateMatrixData } from "./calculateMatrixData";
import { getAvailableShapesForChord } from "./getAvailableShapesForChord";

export const getShapePitchClasses = (
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey,
  baseChordDataKey: BaseChordDataKey,
  guitarShapeDataKey: GuitarShapeDataKey,
  semitoneOffsetFromMajorRoot: number,
): Set<number> => {
  const data = calculateMatrixData(
    unifiedMusicKeysDataKey,
    baseChordDataKey,
    guitarShapeDataKey,
    semitoneOffsetFromMajorRoot,
  );

  return new Set(
    data.guitarShapeIndices.flatMap((i) => {
      const name = data.sharpNoteNames[i];
      return name ? [NOTES_SHARP.indexOf(name)] : [];
    }),
  );
};

export const getAvailableShapePitchClasses = (
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey,
  baseChordDataKey: BaseChordDataKey,
): Set<number> => {
  const union = new Set<number>();
  getAvailableShapesForChord(baseChordDataKey).forEach(
    ({ guitarShapeDataKey, semitoneOffsetFromMajorRoot }) => {
      getShapePitchClasses(
        unifiedMusicKeysDataKey,
        baseChordDataKey,
        guitarShapeDataKey,
        semitoneOffsetFromMajorRoot,
      ).forEach((pc) => union.add(pc));
    },
  );
  return union;
};
