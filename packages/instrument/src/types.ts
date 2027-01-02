type RunTone = "chordA" | "chordB" | "chordABoundary" | "chordBBoundary";

export type PlayingMark = "start" | "target" | RunTone;

export interface SegmentRange {
  start: number;
  end: number;
}

export type NoteRole = "perfectConsonance" | "guideTone" | "color" | "warn";

interface PaintArrow {
  tone: PlayingMark;
  up: boolean;
}

export interface CellPaint {
  tone: PlayingMark;
  second?: PlayingMark;
  arrow?: PaintArrow;
  role?: NoteRole;
}
