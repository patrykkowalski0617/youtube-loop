import {
  getEnharmonicNoteName,
  getNotes,
  type UnifiedMusicKeysDataKey,
} from "@patryk/instrument/theory";

import { PITCH_COUNT } from "@/core";

export function noteNameIn(key: UnifiedMusicKeysDataKey, pitch: number): string {
  const note = getNotes({ length: PITCH_COUNT })[pitch];
  return note ? getEnharmonicNoteName(note, key) : "";
}
