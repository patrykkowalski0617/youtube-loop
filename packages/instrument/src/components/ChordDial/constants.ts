import { BASE_CHORDS, type BaseChord, type BaseChordDataKey, type NoteName, SCALE_SEMITONE_TEMPLATES, type UnifiedMusicKeysDataKey } from "#data";
import { type DiatonicMode, getBaseChordName, getNotes } from "#utils";

import { resolveBaseChordKey } from "./helpers";
import type { ShiftLabels } from "./types";

export const IONIAN_ACTIVE_INDICES: number[] = [
  ...SCALE_SEMITONE_TEMPLATES.ionianScale.template,
];

export const CHROMATIC_SCALE_NOTES_SHARP = getNotes({}).map(
  (note) => note.sharpNoteName,
);
export const CHROMATIC_SCALE_NOTES_FLAT = getNotes({}).map(
  (note) => note.flatNoteName,
);

export const UNIFIED_KEYS_ORDERED: UnifiedMusicKeysDataKey[] = [
  "C",
  "B",
  "Bb",
  "A",
  "Ab",
  "G",
  "F#",
  "F",
  "E",
  "Eb",
  "D",
  "Db",
];

export const OUTER_BASE_CHORD_KEYS: BaseChordDataKey[] = (
  Object.entries(BASE_CHORDS) as [
    BaseChordDataKey,
    (typeof BASE_CHORDS)[BaseChordDataKey],
  ][]
)
  .filter(([, chord]) => chord.isRegularIonianModal)
  .sort(
    (a, b) =>
      a[1].semitoneOffsetFromMajorRoot - b[1].semitoneOffsetFromMajorRoot,
  )
  .map(([key]) => key);

export const FAR_PHYSICAL_INDEX_TO_BASE_CHORD: Record<
  number,
  BaseChordDataKey
> = Object.fromEntries(
  (
    Object.entries(BASE_CHORDS) as [
      BaseChordDataKey,
      (typeof BASE_CHORDS)[BaseChordDataKey],
    ][]
  )
    .filter(([, chord]) => !chord.isRegularIonianModal)
    .map(([key, chord]) => [chord.semitoneOffsetFromMajorRoot, key]),
);

export const OUTER_PHYSICAL_INDEX_TO_BASE_CHORD: Record<
  number,
  BaseChordDataKey
> = Object.fromEntries(
  IONIAN_ACTIVE_INDICES.map((physIndex, i) => [
    physIndex,
    OUTER_BASE_CHORD_KEYS[i],
  ]),
);

const FAR_RING_BY_MODE: Partial<Record<DiatonicMode, BaseChordDataKey[]>> = {
  ionian: ["BaseChord1_7", "BaseChord4_7"],
  aeolian: ["BaseChord3Ph", "BaseChord6_M7", "BaseChord7dim"],
};

export const isOnFarRing = (
  baseChordKey: BaseChordDataKey,
  mode: DiatonicMode,
): boolean => (FAR_RING_BY_MODE[mode] ?? []).includes(baseChordKey);

function buildShiftLabels(unifiedKey: UnifiedMusicKeysDataKey): ShiftLabels {
  const outerNoteLabelsMajor: Record<number, string> = {};
  const outerNoteLabelsMinor: Record<number, string> = {};
  const farNotelabelsMajor: Record<number, string> = {};
  const farNoteLabelsMinor: Record<number, string> = {};

  IONIAN_ACTIVE_INDICES.forEach((physIndex, i) => {
    const rawKey = OUTER_BASE_CHORD_KEYS[i];

    const majorKey = resolveBaseChordKey(rawKey, "ionian");
    const majorChord = BASE_CHORDS[majorKey];
    const majorNoteName = getBaseChordName({
      baseChordDataKey: majorKey,
      unifiedMusicKeysDataKey: unifiedKey,
      isExtendedName: false,
    }) as NoteName;
    outerNoteLabelsMajor[physIndex] =
      `${majorNoteName}${majorChord.modeExtendedName}`;

    const minorKey = resolveBaseChordKey(rawKey, "aeolian");
    const minorChord = BASE_CHORDS[minorKey];
    const minorNoteName = getBaseChordName({
      baseChordDataKey: minorKey,
      unifiedMusicKeysDataKey: unifiedKey,
      isExtendedName: false,
    }) as NoteName;
    outerNoteLabelsMinor[physIndex] =
      `${minorNoteName}${minorChord.modeExtendedName}`;
  });

  Object.entries(FAR_PHYSICAL_INDEX_TO_BASE_CHORD).forEach(
    ([physIndex, baseChordKey]) => {
      const majorKey = resolveBaseChordKey(
        baseChordKey as BaseChordDataKey,
        "ionian",
      );
      const majorChord = BASE_CHORDS[majorKey] as BaseChord;
      const majorNoteName = getBaseChordName({
        baseChordDataKey: majorKey,
        unifiedMusicKeysDataKey: unifiedKey,
        isExtendedName: false,
      }) as NoteName;
      if (isOnFarRing(baseChordKey as BaseChordDataKey, "ionian")) {
        farNotelabelsMajor[Number(physIndex)] =
          `${majorNoteName}${majorChord.modeExtendedName}`;
      }

      const minorKey = resolveBaseChordKey(
        baseChordKey as BaseChordDataKey,
        "aeolian",
      );
      const minorChord = BASE_CHORDS[minorKey] as BaseChord;
      const minorNoteName = getBaseChordName({
        baseChordDataKey: minorKey,
        unifiedMusicKeysDataKey: unifiedKey,
        isExtendedName: false,
      }) as NoteName;
      if (isOnFarRing(baseChordKey as BaseChordDataKey, "aeolian")) {
        farNoteLabelsMinor[Number(physIndex)] =
          `${minorNoteName}${minorChord.modeExtendedName}`;
      }
    },
  );

  return {
    outerNoteLabelsMajor,
    outerNoteLabelsMinor,
    farNotelabelsMajor,
    farNoteLabelsMinor,
  };
}

export const SHIFT_NOTE_LABELS_LOOKUP: ShiftLabels[] = UNIFIED_KEYS_ORDERED.map(
  (unifiedKey) => buildShiftLabels(unifiedKey),
);

export const DIAL_VIEWPORT_SHARE = 88;
export const KNURL_PITCH_DEGREES = 5;
export const GROOVE_WIDTH = 3;

export const LAYER = {
  noteRing: 2,
  noteWell: 3,
  beam: 4,
  chip: 5,
  rim: 6,
  pointer: 7,
  hub: 8,
} as const;

const STAGE_DURATION = 520;

const STAGE_GAP = 120;

const STAGE_PITCH = STAGE_DURATION + STAGE_GAP;

const stageStart = (stage: number) => stage * STAGE_PITCH;

export const ENTRANCE = {
  stageDuration: STAGE_DURATION,
  dialStart: stageStart(0),
  pointerStart: stageStart(1),
  pointerTurn: 8,
  ringStart: stageStart(2),
  ringTurn: 10,
  lampStart: stageStart(3),
  lampLateDelay: STAGE_PITCH / 2,
} as const;

export const CHIP_MOVE_MS = 260;

export const HUB_PRESS_SCALE = 0.94;

export const TYPE_RATIO = {
  chip: 0.055,
  chipCaption: 0.026,
  chipGap: 0.006,
  readout: 0.045,
  modeName: 0.038,
  modeAlias: 0.031,
  note: 0.031,
} as const;
export const DIAL_POSITIONS = 12;
export const DEGREES_PER_POSITION = 360 / DIAL_POSITIONS;
export const FRICTION_COEFFICIENT = 0.95;
export const STOP_VELOCITY_THRESHOLD = 0.01;
export const MAX_PAUSE_DURATION_BEFORE_RELEASE = 50;
export const FRAME_DURATION_MS = 16;
export const DEFAULT_SNAP_DURATION = "0.2s";
export const SPIN_END_SNAP_DURATION = "1s";

export const RING_PROPERTY = {
  body: "--chord-dial-note-ring",
  backdrop: "--chord-dial-note-ring-backdrop",
} as const;

export const DIAL_PROPERTY = {
  size: "--chord-dial-size",
  noteSize: "--chord-dial-note-size",
  chipForeground: "--chord-dial-chip-foreground",
  chipHover: "--chord-dial-chip-hover",
  chipPressed: "--chord-dial-chip-pressed",
  chipSelected: "--chord-dial-chip-selected",
  noteBackground: "--chord-dial-note-background",
  noteForeground: "--chord-dial-note-foreground",
  noteShadow: "--chord-dial-note-shadow",
  rootBackground: "--chord-dial-note-root-background",
  rootForeground: "--chord-dial-note-root-foreground",
  rootShadow: "--chord-dial-note-root-shadow",
} as const;

export const PLATE_PROPERTY = {
  outline: "--chord-dial-plate-outline",
  body: "--chord-dial-plate",
  backdrop: "--chord-dial-plate-backdrop",
  chipBase: "--chord-dial-chip-base",
} as const;
