export const boxSpacerMarker = "•";

export const disabledBoxNames = [
  "E",
  "F",
  boxSpacerMarker,
  "G",
  boxSpacerMarker,
  "A",
  boxSpacerMarker,
  "B",
  "C",
  boxSpacerMarker,
  "D",
  boxSpacerMarker,
  "E",
  "F",
  boxSpacerMarker,
  "G",
  boxSpacerMarker,
  "A",
  boxSpacerMarker,
  "B",
  "C",
  boxSpacerMarker,
  "D",
  boxSpacerMarker,
  "E",
];

export const STRIP_PADDING_LEFT = "10px";

export const STRIP_HEIGHT = 34;
export const PLATE_HEIGHT = 28;
export const PUCK_SIZE = 30;
export const PUCK_RIM = 2;
export const PLATE_FILLET = 8;

export const MARKER_PROPERTY = {
  plate: "--fretboard-markers-plate",
  backdrop: "--fretboard-markers-plate-backdrop",
  edge: "--fretboard-markers-plate-edge",
  outline: "--fretboard-markers-plate-outline",
  text: "--fretboard-markers-foreground",
  restOpacity: "--fretboard-markers-rest-opacity",
  puck: "--fretboard-markers-puck",
  puckRestOpacity: "--fretboard-markers-puck-rest-opacity",
  dimple: "--fretboard-markers-dimple",
  grip: "--fretboard-markers-grip",
  gripBase: "--fretboard-markers-grip-base",
} as const;
