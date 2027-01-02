import {
  getEnharmonicNoteName,
  getNotes,
  type UnifiedMusicKeysDataKey,
} from "@patryk/instrument/theory";

const PITCH_COUNT = 12;

export function noteNameIn(key: UnifiedMusicKeysDataKey, pitch: number): string {
  const note = getNotes({ length: PITCH_COUNT })[pitch];
  return note ? getEnharmonicNoteName(note, key) : "";
}
