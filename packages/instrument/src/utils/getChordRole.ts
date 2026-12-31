import { BASE_CHORDS, type BaseChordDataKey, type ChordRole } from "#data";

import {
  degreeInMode,
  getModeRootOffset,
  type DiatonicMode,
} from "./diatonicModes";

const ROLE_BY_DEGREE: ChordRole[] = [
  "tonic",
  "subdominant",
  "tonic",
  "subdominant",
  "dominant",
  "tonic",
  "dominant",
];

export const getChordRole = (
  baseChordDataKey: BaseChordDataKey,
  mode: DiatonicMode,
): ChordRole => {
  const chord = BASE_CHORDS[baseChordDataKey];
  if (!chord.isRegularIonianModal) return chord.role;

  const degree = degreeInMode(
    chord.semitoneOffsetFromMajorRoot,
    getModeRootOffset(mode),
  );

  return degree < 0 ? chord.role : ROLE_BY_DEGREE[degree];
};
