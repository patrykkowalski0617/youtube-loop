import {
  NOTES_SHARP,
  type BaseChordDataKey,
  type GuitarShapeDataKey,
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
    data.guitarShapeIndices
      .map((i) => data.sharpNoteNames[i])
      .filter(Boolean)
      .map((name) =>
        NOTES_SHARP.indexOf(name as (typeof NOTES_SHARP)[number]),
      ),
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
