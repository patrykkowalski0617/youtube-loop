import { type UnifiedMusicKeysDataKey } from "@patryk/instrument/theory";

import { type ChordFamily, type FretboardState } from "@/core";

import { musicKeyOf } from "./boardState";
import { chordSoundOf } from "./chordSound";
import { noteNameIn } from "./noteNameIn";

const SUFFIXES: Record<ChordFamily, string> = { major: "", minor: "m", diminished: "dim" };

export function shortChordName(
  state: FretboardState | null,
  songKey: UnifiedMusicKeysDataKey | null,
): string | null {
  const sound = chordSoundOf(state);
  const key = songKey ?? musicKeyOf(state?.musicKey);
  return sound && key ? `${noteNameIn(key, sound.root)}${SUFFIXES[sound.family]}` : null;
}
