export type RunTone =
  | "chordA"
  | "chordB"
  | "chordABoundary"
  | "chordBBoundary";

export type PlayingMark = "start" | "target" | RunTone;

export interface SegmentRange {
  start: number;
  end: number;
}
