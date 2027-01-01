import {
  BASE_CHORDS,
  type BaseChordDataKey,
  SCALE_SEMITONE_TEMPLATES,
  type UnifiedMusicKeysDataKey,
} from "#data";
import { getNotes } from "#utils";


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

export const OUTER_PHYSICAL_INDEX_TO_BASE_CHORD: Record<
  number,
  BaseChordDataKey
> = Object.fromEntries(
  IONIAN_ACTIVE_INDICES.map((physIndex, i) => [
    physIndex,
    OUTER_BASE_CHORD_KEYS[i],
  ]),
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

export const HUB_PRESS_SCALE = 0.94;

export const TYPE_RATIO = {
  chip: 0.055,
  chipGap: 0.006,
  readout: 0.045,
  scale: 0.031,
  modeName: 0.038,
  modeAlias: 0.031,
  note: 0.031,
} as const;
export const DIAL_POSITIONS = 12;
export const DEGREES_PER_POSITION = 360 / DIAL_POSITIONS;
export const RING_PROPERTY = {
  body: "--chord-dial-note-ring",
  backdrop: "--chord-dial-note-ring-backdrop",
} as const;

export const DIAL_PROPERTY = {
  size: "--chord-dial-size",
  noteSize: "--chord-dial-note-size",
  chipForeground: "--chord-dial-chip-foreground",
  chipLit: "--chord-dial-chip-lit",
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
