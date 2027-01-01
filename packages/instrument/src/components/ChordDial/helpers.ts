import {
  BASE_CHORDS,
  type BaseChordDataKey,
  type ChordRole,
  UNIFIED_MUSIC_KEYS,
  type UnifiedMusicKeysDataKey,
} from "#data";
import {
  type DiatonicMode,
  getBaseChordName,
  getBaseChordRoleNumName,
  getChordRole,
  getModeRootOffset,
  mod12,
} from "#utils";

import {
  CHROMATIC_SCALE_NOTES_FLAT,
  CHROMATIC_SCALE_NOTES_SHARP,
  IONIAN_ACTIVE_INDICES,
  OUTER_PHYSICAL_INDEX_TO_BASE_CHORD,
  UNIFIED_KEYS_ORDERED,
} from "./constants";
import type { DialChip, DialChord, DialReading } from "./types";

export const getRingNoteNames = (shift: number) =>
  UNIFIED_MUSIC_KEYS[UNIFIED_KEYS_ORDERED[shift]].isFlatTune
    ? CHROMATIC_SCALE_NOTES_FLAT
    : CHROMATIC_SCALE_NOTES_SHARP;

export const getModeTonic = (shift: number, mode: DiatonicMode) =>
  getRingNoteNames(shift)[mod12(getModeRootOffset(mode) - shift)];

export const getKeyShift = (key: UnifiedMusicKeysDataKey | null): number =>
  key === null ? 0 : Math.max(0, UNIFIED_KEYS_ORDERED.indexOf(key));

export function resolveBaseChordKey(
  baseChordKey: BaseChordDataKey,
  mode: DiatonicMode,
): BaseChordDataKey {
  if (mode !== "aeolian") return baseChordKey;
  if (baseChordKey === "BaseChord3") return "BaseChord3Ph";
  if (baseChordKey === "BaseChord3Ph") return "BaseChord3";
  return baseChordKey;
}

interface LitChord {
  slot: number;
  baseChordKey: BaseChordDataKey;
}

const findLitChord = (
  musicKey: UnifiedMusicKeysDataKey,
  { musicKey: chordKey, baseChordKey }: DialChord,
): LitChord | null => {
  const chord = BASE_CHORDS[baseChordKey];
  const slot = mod12(
    UNIFIED_MUSIC_KEYS[chordKey].semitonOffsetFromC +
      chord.semitoneOffsetFromMajorRoot -
      UNIFIED_MUSIC_KEYS[musicKey].semitonOffsetFromC,
  );
  if (chordKey === musicKey) return { slot, baseChordKey };

  const equivalent = (
    Object.keys(BASE_CHORDS) as BaseChordDataKey[]
  ).find(
    (key) =>
      BASE_CHORDS[key].semitoneOffsetFromMajorRoot === slot &&
      BASE_CHORDS[key].modeExtendedName === chord.modeExtendedName,
  );
  return equivalent ? { slot, baseChordKey: equivalent } : null;
};

const chipsFor = (mode: DiatonicMode, lit: LitChord | null): DialChip[] =>
  IONIAN_ACTIVE_INDICES.map((slot) => {
    const key =
      lit?.slot === slot
        ? lit.baseChordKey
        : resolveBaseChordKey(OUTER_PHYSICAL_INDEX_TO_BASE_CHORD[slot], mode);
    const role: ChordRole = getChordRole(key, mode);
    return { slot, label: getBaseChordRoleNumName(key, mode), role };
  });

export function readDial(
  musicKey: UnifiedMusicKeysDataKey | null,
  mode: DiatonicMode,
  chord: DialChord | null,
): DialReading {
  const shift = getKeyShift(musicKey);
  const lit = musicKey && chord ? findLitChord(musicKey, chord) : null;
  return {
    mode,
    shift,
    tonic: musicKey === null ? null : getModeTonic(shift, mode),
    chips: chipsFor(mode, lit),
    litSlot: lit?.slot ?? null,
    chordName: chord
      ? getBaseChordName({
          baseChordDataKey: chord.baseChordKey,
          unifiedMusicKeysDataKey: chord.musicKey,
        })
      : null,
  };
}
