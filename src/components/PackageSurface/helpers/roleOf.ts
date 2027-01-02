import {
  BASE_CHORDS,
  type ChordRole,
  type DiatonicMode,
  getChordRole,
} from "@patryk/instrument/theory";

import { type FretboardState } from "@/core";

import { chordKeyOf, DEFAULT_MODE, musicKeyOf } from "./boardState";

export function roleOf(state: FretboardState | null): ChordRole | undefined {
  const chordKey = chordKeyOf(state?.baseChordKey);
  if (!musicKeyOf(state?.musicKey) || !chordKey) return undefined;
  const mode = (state?.mode as DiatonicMode | undefined) ?? DEFAULT_MODE;
  const { isRegularIonianModal, role } = BASE_CHORDS[chordKey];
  return isRegularIonianModal ? getChordRole(chordKey, mode) : role;
}
