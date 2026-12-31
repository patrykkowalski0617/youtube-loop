import type { ChordDialPick, ShapePick } from "@patryk/instrument/dial";
import { type FretboardShapeState, numberOfFrets } from "@patryk/instrument/fretboard";
import {
  BASE_CHORDS,
  type BaseChordDataKey,
  type DiatonicMode,
  getDefaultShapeSelection,
  GUITAR_SHAPES,
  type GuitarShapeDataKey,
  UNIFIED_MUSIC_KEYS,
  type UnifiedMusicKeysDataKey,
} from "@patryk/instrument/theory";

import { type FretboardState, type FretRange } from "@/core";

export const FULL_NECK: FretRange = { start: 0, end: numberOfFrets };
export const DEFAULT_MODE: DiatonicMode = "ionian";

const EMPTY_BOARD: FretboardShapeState = {
  unifiedMusicKeysDataKey: null,
  baseChordDataKey: null,
  guitarShapeDataKey: null,
  semitoneOffsetFromMajorRoot: null,
};

const isKeyOf = <T extends object>(data: T, key: string): key is Extract<keyof T, string> =>
  Object.hasOwn(data, key);

export const musicKeyOf = (key: string | undefined): UnifiedMusicKeysDataKey | null =>
  key !== undefined && isKeyOf(UNIFIED_MUSIC_KEYS, key) ? key : null;

export const chordKeyOf = (key: string | undefined): BaseChordDataKey | null =>
  key !== undefined && isKeyOf(BASE_CHORDS, key) ? key : null;

const shapeKeyOf = (key: string | undefined): GuitarShapeDataKey | null =>
  key !== undefined && isKeyOf(GUITAR_SHAPES, key) ? key : null;

export function selectedShapeOf(state: FretboardState | null): ShapePick | null {
  const shapeKey = shapeKeyOf(state?.shape?.shapeKey);
  return shapeKey && state?.shape ? { shapeKey, offset: state.shape.offset } : null;
}

export function boardStateOf(state: FretboardState | null): FretboardShapeState {
  if (!state) return EMPTY_BOARD;
  const shape = selectedShapeOf(state);
  return {
    unifiedMusicKeysDataKey: musicKeyOf(state.musicKey),
    baseChordDataKey: chordKeyOf(state.baseChordKey),
    guitarShapeDataKey: shape?.shapeKey ?? null,
    semitoneOffsetFromMajorRoot: shape?.offset ?? null,
    customShapePitchClasses: state.customShapePitchClasses ?? null,
  };
}

export function stateOfPick(
  { musicKey, baseChordKey, mode }: ChordDialPick,
  range: FretRange | null,
): FretboardState {
  const shape = getDefaultShapeSelection(musicKey, baseChordKey);
  return {
    musicKey,
    baseChordKey,
    mode,
    shape: shape && {
      shapeKey: shape.guitarShapeDataKey,
      offset: shape.semitoneOffsetFromMajorRoot,
    },
    range,
  };
}
