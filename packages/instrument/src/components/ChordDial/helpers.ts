import {
  type BaseChordDataKey,
  UNIFIED_MUSIC_KEYS,
  type UnifiedMusicKeysDataKey,
} from "#data";
import {
  type DiatonicMode,
  getBaseChordRoleNumName,
  getModeRootOffset,
  isBasicMode,
  mod12,
} from "#utils";

import {
  CHROMATIC_SCALE_NOTES_FLAT,
  CHROMATIC_SCALE_NOTES_SHARP,
  DEGREES_PER_POSITION,
  FAR_PHYSICAL_INDEX_TO_BASE_CHORD,
  IONIAN_ACTIVE_INDICES,
  isOnFarRing,
  OUTER_BASE_CHORD_KEYS,
  OUTER_PHYSICAL_INDEX_TO_BASE_CHORD,
  SHIFT_NOTE_LABELS_LOOKUP,
  UNIFIED_KEYS_ORDERED,
} from "./constants";
import type { ChordDialPick } from "./types";

export const getRingNoteNames = (shift: number) =>
  UNIFIED_MUSIC_KEYS[UNIFIED_KEYS_ORDERED[shift]].isFlatTune
    ? CHROMATIC_SCALE_NOTES_FLAT
    : CHROMATIC_SCALE_NOTES_SHARP;

export const getModeTonic = (shift: number, mode: DiatonicMode) =>
  getRingNoteNames(shift)[mod12(getModeRootOffset(mode) - shift)];

export function resolveBaseChordKey(
  baseChordKey: BaseChordDataKey,
  mode: DiatonicMode,
): BaseChordDataKey {
  if (mode !== "aeolian") return baseChordKey;
  if (baseChordKey === "BaseChord3") return "BaseChord3Ph";
  if (baseChordKey === "BaseChord3Ph") return "BaseChord3";
  return baseChordKey;
}

export const baseChordKeyForSlot = (
  slot: number,
  isBorrowed: boolean,
): BaseChordDataKey | undefined =>
  (isBorrowed ? FAR_PHYSICAL_INDEX_TO_BASE_CHORD[slot] : undefined) ??
  OUTER_PHYSICAL_INDEX_TO_BASE_CHORD[slot];

const getModeOuterNumeral = (mode: DiatonicMode, physIndex: number): string => {
  const i = IONIAN_ACTIVE_INDICES.indexOf(physIndex);
  if (i < 0) return "";
  const baseChordKey = resolveBaseChordKey(OUTER_BASE_CHORD_KEYS[i], mode);
  return getBaseChordRoleNumName(baseChordKey, mode);
};

export const computeNumeralOuterLabels = (
  mode: DiatonicMode,
): Record<number, string> => {
  const labels: Record<number, string> = {};
  IONIAN_ACTIVE_INDICES.forEach((physIndex) => {
    const numeral = getModeOuterNumeral(mode, physIndex);
    if (numeral) labels[physIndex] = numeral;
  });
  return labels;
};

export const computeNumeralFarLabels = (
  mode: DiatonicMode,
): Record<number, string> => {
  if (!isBasicMode(mode)) return {};
  const labels: Record<number, string> = {};
  Object.entries(FAR_PHYSICAL_INDEX_TO_BASE_CHORD).forEach(
    ([physIndex, baseChordKey]) => {
      if (!isOnFarRing(baseChordKey as BaseChordDataKey, mode)) return;
      const resolvedKey = resolveBaseChordKey(
        baseChordKey as BaseChordDataKey,
        mode,
      );
      const roleName = getBaseChordRoleNumName(resolvedKey, mode);
      if (roleName) labels[Number(physIndex)] = roleName;
    },
  );
  return labels;
};

const EMPTY_LABELS: Record<number, string> = Object.freeze({});

export const getNoteLabelsForShift = (shift: number, mode: DiatonicMode) => {
  const {
    outerNoteLabelsMajor,
    outerNoteLabelsMinor,
    farNotelabelsMajor,
    farNoteLabelsMinor,
  } = SHIFT_NOTE_LABELS_LOOKUP[shift];
  const useMinor = mode === "aeolian";
  return {
    outerNoteLabels: useMinor ? outerNoteLabelsMinor : outerNoteLabelsMajor,
    farNoteLabels:
      mode === "ionian"
        ? farNotelabelsMajor
        : useMinor
          ? farNoteLabelsMinor
          : EMPTY_LABELS,
  };
};

export const getInitialShift = (
  key: UnifiedMusicKeysDataKey | null,
): number => {
  if (key === null) return 0;
  const index = UNIFIED_KEYS_ORDERED.indexOf(key);
  return index === -1 ? 0 : index;
};

export const getPointerCoordinates = (
  event: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent,
) => ({
  x: "touches" in event ? event.touches[0].clientX : event.clientX,
  y: "touches" in event ? event.touches[0].clientY : event.clientY,
});

export const easeInOut = (progress: number): number =>
  progress < 0.5
    ? 2 * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 2) / 2;

export const chipAngleOf = (
  chipAngles: Record<number, number>,
  id: number,
  slot: number,
): number => chipAngles[id] ?? slot * DEGREES_PER_POSITION;

export const chordPickFor = (
  clickedIndex: number,
  isFarOuter: boolean,
  shift: number,
  mode: DiatonicMode,
): ChordDialPick => {
  const slotChords = isFarOuter
    ? FAR_PHYSICAL_INDEX_TO_BASE_CHORD
    : OUTER_PHYSICAL_INDEX_TO_BASE_CHORD;
  return {
    musicKey: UNIFIED_KEYS_ORDERED[shift],
    baseChordKey: resolveBaseChordKey(
      slotChords[clickedIndex] ?? "BaseChord1",
      mode,
    ),
    mode,
  };
};
