import { type NoteName, UNIFIED_MUSIC_KEYS, type UnifiedMusicKeysDataKey } from "#data";

import type { NoteObject } from "./getNotes";

export const getEnharmonicNoteName = (
  noteObject: NoteObject,
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey,
): NoteName => {
  const isFlatTune = UNIFIED_MUSIC_KEYS[unifiedMusicKeysDataKey].isFlatTune;
  return isFlatTune ? noteObject.flatNoteName : noteObject.sharpNoteName;
};
