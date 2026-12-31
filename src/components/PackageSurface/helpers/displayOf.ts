import {
  BASE_CHORDS,
  type ChordRole,
  type DiatonicMode,
  getBaseChordName,
  getBaseChordRoleNumName,
  getChordRole,
  getEnharmonicNoteName,
  getGuitarShapeName,
  getModeRootOffset,
  getNotes,
  modeDisplayName,
  UNIFIED_MUSIC_KEYS,
  type UnifiedMusicKeysDataKey,
} from "@patryk/instrument/theory";

import { type FretboardState } from "@/core";

import { chordKeyOf, DEFAULT_MODE, musicKeyOf, selectedShapeOf } from "./boardState";

const TWO_OCTAVES = 24;

export interface ChordDisplayText {
  root: string;
  mode: DiatonicMode;
  modeName: string;
  chord: string;
  numeral: string;
  role: ChordRole;
  shape: string | null;
  customShape: boolean;
}

const rootNoteOf = (musicKey: UnifiedMusicKeysDataKey, mode: DiatonicMode): string => {
  const offset = UNIFIED_MUSIC_KEYS[musicKey].semitonOffsetFromC + getModeRootOffset(mode);
  const note = getNotes({ length: TWO_OCTAVES })[offset];
  return note ? getEnharmonicNoteName(note, musicKey) : "";
};

export function displayOf(state: FretboardState | null): ChordDisplayText | null {
  const musicKey = musicKeyOf(state?.musicKey);
  const chordKey = chordKeyOf(state?.baseChordKey);
  if (!musicKey || !chordKey) return null;
  const mode = (state?.mode as DiatonicMode | undefined) ?? DEFAULT_MODE;
  const shape = selectedShapeOf(state);
  const named =
    shape &&
    getGuitarShapeName({
      guitarShapeDataKey: shape.shapeKey,
      unifiedMusicKeysDataKey: musicKey,
      semitoneOffsetFromMajorRoot: shape.offset,
    });
  return {
    root: rootNoteOf(musicKey, mode),
    mode,
    modeName: modeDisplayName(mode),
    chord: getBaseChordName({ baseChordDataKey: chordKey, unifiedMusicKeysDataKey: musicKey }),
    numeral: getBaseChordRoleNumName(chordKey, mode),
    role: BASE_CHORDS[chordKey].isRegularIonianModal
      ? getChordRole(chordKey, mode)
      : BASE_CHORDS[chordKey].role,
    shape: named && `${named.guitarShapeNoteName} ${named.guitarShapeLabel ?? ""}`,
    customShape: Boolean(state?.customShapePitchClasses),
  };
}
