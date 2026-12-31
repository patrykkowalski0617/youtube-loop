import {
  BASE_CHORDS,
  type BaseChordDataKey,
  GUITAR_SHAPES,
  type GuitarShapeDataKey,
  UNIFIED_MUSIC_KEYS,
  type UnifiedMusicKeysDataKey,
} from "#data";

import type { NoteClassifierParams } from "./createNoteClassifier";

export interface ShapeSelectionKeys {
  baseChordDataKey: BaseChordDataKey | null;
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey | null;
  guitarShapeDataKey: GuitarShapeDataKey | null;
  semitoneOffsetFromMajorRoot: number | null;
}

export const resolveShapeSelection = ({
  baseChordDataKey,
  unifiedMusicKeysDataKey,
  guitarShapeDataKey,
  semitoneOffsetFromMajorRoot,
}: ShapeSelectionKeys): NoteClassifierParams | null => {
  const baseChord = baseChordDataKey
    ? BASE_CHORDS[baseChordDataKey]
    : undefined;
  const guitarShape = guitarShapeDataKey
    ? GUITAR_SHAPES[guitarShapeDataKey]
    : undefined;
  const unifiedMusicKey = unifiedMusicKeysDataKey
    ? UNIFIED_MUSIC_KEYS[unifiedMusicKeysDataKey]
    : null;

  if (
    !baseChord ||
    !guitarShape ||
    !unifiedMusicKey ||
    semitoneOffsetFromMajorRoot === null
  )
    return null;

  return {
    baseChord,
    guitarShape,
    keyOffset: unifiedMusicKey.semitonOffsetFromC,
    semitoneOffsetFromMajorRoot,
  };
};
