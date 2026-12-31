import { _4 } from "#data";
import { STRINGS_CONFIG } from "#utils/stringsConfig";
import WoodImage from "#assets/wood.webp";

export { STRINGS_CONFIG };

export const DEFAULT_WOOD_TEXTURE: string = WoodImage;

export const MIN_FRET_RANGE_SPAN = _4;

export const OUTSIDE_FRETBOARD =
  "A fretboard part was rendered outside GuitarFretboard.";

export type StringIndexes = [0, 1, 2, 3, 4, 5];

export const stringIndexes: StringIndexes = [0, 1, 2, 3, 4, 5];

export const numberOfFrets = 25;

export const FRETBOARD_WIDTH = "1400px";

export const ENTRANCE_PROPERTY = {
  board: "--fretboard-board-animation",
  boardOrigin: "--fretboard-board-transform-origin",
  strip: "--fretboard-strip-animation",
} as const;

export const NECK_DEPTH_PROPERTY = "--fretboard-neck-depth";
export const NECK_BACK_OVERLAP = "8px";

export const NUMBERS_VISIBILITY_PROPERTY = "--fretboard-numbers-visibility";

export const FRET_NUMBERS_ROW_HEIGHT = "16px";

export const WOOD_BRIGHTNESS = 1.26;
export const WOOD_TEXTURE_VAR = "--fretboard-texture-wood";
export const WOOD_SATURATION = 1.04;

export const FRETBOARD_TOP_CLIP = "10px";
export const FRETBOARD_BOTTOM_CLIP = "10px";

export const NUT_SLOT_HEIGHTS = [
  "4px",
  "4.5px",
  "5.5px",
  "6px",
  "6.5px",
  "7px",
];

const DEVICE_PIXEL = "var(--device-px, 1px)";

export const FRET_ROW_HEIGHT = `round(36px, ${DEVICE_PIXEL})`;

export const STRING_HEIGHTS = [
  "0.5px",
  "0.5px",
  "1.5px",
  "1.5px",
  "1.5px",
  "2px",
];

export const stringHeight = (height: string): string =>
  `max(${DEVICE_PIXEL}, round(${height}, ${DEVICE_PIXEL}))`;

export const stringTop = (height: string): string =>
  `round(calc(${FRET_ROW_HEIGHT} / 2 - ${stringHeight(height)} / 2), ${DEVICE_PIXEL})`;

export const isFullStringRange = (visibleStrings: readonly number[]): boolean =>
  visibleStrings.length === STRINGS_CONFIG.length;
