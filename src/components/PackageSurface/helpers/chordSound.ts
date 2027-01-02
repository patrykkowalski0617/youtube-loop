import { BASE_CHORDS, UNIFIED_MUSIC_KEYS } from "@patryk/instrument/theory";

import { type ChordFamily, type ChordTriad, type FretboardState } from "@/core";

import { chordKeyOf, musicKeyOf } from "./boardState";
import { chordFamilyOf } from "./chordFamilies";

const PITCH_COUNT = 12;
const PLAIN_FAMILY: ChordFamily = "major";

export function chordSoundOf(state: FretboardState | null): ChordTriad | null {
  const musicKey = musicKeyOf(state?.musicKey);
  const chordKey = chordKeyOf(state?.baseChordKey);
  if (!musicKey || !chordKey) return null;
  const offset =
    UNIFIED_MUSIC_KEYS[musicKey].semitonOffsetFromC +
    BASE_CHORDS[chordKey].semitoneOffsetFromMajorRoot;
  return { root: offset % PITCH_COUNT, family: chordFamilyOf(chordKey) ?? PLAIN_FAMILY };
}
