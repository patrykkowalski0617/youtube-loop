import type { ShapeSelectionKeys } from "./resolveShapeSelection";
import { getShapePitchClasses } from "./getAvailableShapePitchClasses";
import { matchShapeByPitchClasses } from "./matchShapeByPitchClasses";

export interface EditableShapeState extends ShapeSelectionKeys {
  customShapePitchClasses?: number[] | null;
}

export type ShapeNoteChange = Pick<
  Required<EditableShapeState>,
  | "guitarShapeDataKey"
  | "semitoneOffsetFromMajorRoot"
  | "customShapePitchClasses"
>;

export const toggleShapeNote = (
  {
    unifiedMusicKeysDataKey,
    baseChordDataKey,
    guitarShapeDataKey,
    semitoneOffsetFromMajorRoot,
    customShapePitchClasses,
  }: EditableShapeState,
  pitchClass: number,
  action: "enable" | "disable",
): ShapeNoteChange | null => {
  if (
    !unifiedMusicKeysDataKey ||
    !baseChordDataKey ||
    !guitarShapeDataKey ||
    semitoneOffsetFromMajorRoot === null
  )
    return null;

  const next = new Set(
    customShapePitchClasses ??
      getShapePitchClasses(
        unifiedMusicKeysDataKey,
        baseChordDataKey,
        guitarShapeDataKey,
        semitoneOffsetFromMajorRoot,
      ),
  );
  if (action === "enable") next.add(pitchClass);
  else next.delete(pitchClass);

  const match = matchShapeByPitchClasses(
    unifiedMusicKeysDataKey,
    baseChordDataKey,
    next,
  );

  if (match)
    return {
      guitarShapeDataKey: match.guitarShapeDataKey,
      semitoneOffsetFromMajorRoot: match.semitoneOffsetFromMajorRoot,
      customShapePitchClasses: null,
    };

  return {
    guitarShapeDataKey,
    semitoneOffsetFromMajorRoot,
    customShapePitchClasses: [...next].sort((a, b) => a - b),
  };
};
