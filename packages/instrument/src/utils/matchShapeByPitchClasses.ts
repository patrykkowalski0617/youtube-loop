import type {
  BaseChordDataKey,
  GuitarShapeDataKey,
  UnifiedMusicKeysDataKey,
} from "#data";
import { getShapePitchClasses } from "./getAvailableShapePitchClasses";
import { getAvailableShapesForChord } from "./getAvailableShapesForChord";

export interface MatchedShape {
  guitarShapeDataKey: GuitarShapeDataKey;
  semitoneOffsetFromMajorRoot: number;
}

const sameSet = (a: Set<number>, b: Set<number>): boolean =>
  a.size === b.size && [...a].every((value) => b.has(value));

export const matchShapeByPitchClasses = (
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey,
  baseChordDataKey: BaseChordDataKey,
  pitchClasses: Set<number>,
): MatchedShape | null => {
  const match = getAvailableShapesForChord(baseChordDataKey).find((shape) =>
    sameSet(
      pitchClasses,
      getShapePitchClasses(
        unifiedMusicKeysDataKey,
        baseChordDataKey,
        shape.guitarShapeDataKey,
        shape.semitoneOffsetFromMajorRoot,
      ),
    ),
  );

  return match ?? null;
};
