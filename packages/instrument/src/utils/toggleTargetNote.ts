import type { SharpNoteName } from "#data";
import type { ShapeSelectionKeys } from "./resolveShapeSelection";
import { resolveTargetNoteEligibility } from "./resolveTargetNoteEligibility";
import { DEFAULT_TARGET_NOTE_INDICES } from "./targetNotes";

export const toggleTargetIndex = (
  targetNoteIndices: readonly number[] | undefined,
  position: number,
): number[] => {
  const current = targetNoteIndices ?? DEFAULT_TARGET_NOTE_INDICES;
  return current.includes(position)
    ? current.filter((index) => index !== position)
    : [...current, position];
};

export const toggleTargetNote = (
  {
    unifiedMusicKeysDataKey,
    baseChordDataKey,
    guitarShapeDataKey,
    semitoneOffsetFromMajorRoot,
  }: ShapeSelectionKeys,
  targetNoteIndices: readonly number[] | undefined,
  sharpNoteName: SharpNoteName,
): number[] | null => {
  if (
    !unifiedMusicKeysDataKey ||
    !baseChordDataKey ||
    !guitarShapeDataKey ||
    semitoneOffsetFromMajorRoot === null
  )
    return null;

  const { isEligible, position } = resolveTargetNoteEligibility(
    unifiedMusicKeysDataKey,
    baseChordDataKey,
    guitarShapeDataKey,
    semitoneOffsetFromMajorRoot,
    sharpNoteName,
  );
  return isEligible && position !== null
    ? toggleTargetIndex(targetNoteIndices, position)
    : null;
};
