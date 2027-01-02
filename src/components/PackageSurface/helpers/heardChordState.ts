import {
  BASE_CHORDS,
  type BaseChordDataKey,
  getDefaultShapeSelection,
  UNIFIED_MUSIC_KEYS,
  type UnifiedMusicKeysDataKey,
} from "@patryk/instrument/theory";

import { type FretboardState, type HeardChord } from "@/core";

import { DEFAULT_MODE } from "./boardState";
import { chordFamilyOf } from "./chordFamilies";

const PITCH_COUNT = 12;
const SEMITONES_PER_FIFTH = 7;
const SEVENTH_MISMATCH = 0.5;
const ALTERED_CHORD = 0.25;

const SEVENTHS: Record<string, HeardChord["seventh"]> = {
  M7: "major",
  "7": "minor",
  m7: "minor",
  "m (M7)": "major",
  m7b5: "minor",
  dim7: "diminished",
};

const keysOf = <T extends object>(data: T) => Object.keys(data) as (keyof T)[];

function fifthsApart(a: number, b: number): number {
  const steps = ((a - b + PITCH_COUNT) * SEMITONES_PER_FIFTH) % PITCH_COUNT;
  return Math.min(steps, PITCH_COUNT - steps);
}

interface Placement {
  musicKey: UnifiedMusicKeysDataKey;
  baseChordKey: BaseChordDataKey;
  cost: number;
}

function placements(chord: HeardChord, songTonic: number): Placement[] {
  return keysOf(BASE_CHORDS).flatMap((baseChordKey) => {
    const base = BASE_CHORDS[baseChordKey];
    if (chordFamilyOf(baseChordKey) !== chord.family) return [];
    const sevenths = SEVENTHS[base.modeExtendedName] === chord.seventh || chord.seventh === "none";
    const tonic =
      (chord.root - base.semitoneOffsetFromMajorRoot + PITCH_COUNT + PITCH_COUNT) % PITCH_COUNT;
    const musicKey = keysOf(UNIFIED_MUSIC_KEYS).find(
      (key) => UNIFIED_MUSIC_KEYS[key].semitonOffsetFromC === tonic,
    );
    if (!musicKey) return [];
    const cost =
      fifthsApart(tonic, songTonic) +
      (sevenths ? 0 : SEVENTH_MISMATCH) +
      (base.isRegularIonianModal ? 0 : ALTERED_CHORD);
    return [{ musicKey, baseChordKey, cost }];
  });
}

export function heardChordState(chord: HeardChord, songTonic: number): FretboardState {
  const { musicKey, baseChordKey } = placements(chord, songTonic).reduce((a, b) =>
    b.cost < a.cost ? b : a,
  );
  const shape = getDefaultShapeSelection(musicKey, baseChordKey);
  return {
    musicKey,
    baseChordKey,
    mode: DEFAULT_MODE,
    shape: shape && {
      shapeKey: shape.guitarShapeDataKey,
      offset: shape.semitoneOffsetFromMajorRoot,
    },
    range: null,
  };
}
