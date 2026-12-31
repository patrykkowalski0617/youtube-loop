import type { NoteId } from "#utils";

export const DEFAULT_FIRST_NOTE_ID: NoteId = "E-2";
export const DEFAULT_NUMBER_OF_KEYS = 49;

export const WHITE_KEY_WIDTH = 48;
export const WHITE_KEY_HEIGHT = 140;
export const BLACK_KEY_HEIGHT = 85;
export const BLACK_KEY_WIDTH = 23;
export const KEY_GAP = 1;
export const KEY_BORDER = 1;
export const BODY_RADIUS = "16px";
export const BODY_TOP_BORDER = 3;
export const BODY_HEIGHT = WHITE_KEY_HEIGHT + BODY_TOP_BORDER;
export const BLACK_KEY_INSET = WHITE_KEY_HEIGHT - BLACK_KEY_HEIGHT + 1;
export const DEFAULT_EYE_DISTANCE = 800;
export const MOVEMENT_PROPERTY = {
  tilt: "--piano-tilt",
  transform: "--piano-transform",
  eye: "--piano-eye",
  faceDepth: "--piano-face-depth",
} as const;
export const LABEL_INSET = 12;
export const MARKER_WIDTH = 44;
export const MARKER_HEIGHT = 34;
export const MARKER_RADIUS = "9px";
export const TRIPLE_BLACK_OFFSET = BLACK_KEY_WIDTH / 4 + 2;
export const DOUBLE_BLACK_OFFSET = TRIPLE_BLACK_OFFSET - 3;
