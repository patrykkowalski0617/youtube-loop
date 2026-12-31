import type { RunTone } from "#types";

export type ChordTone = Extract<RunTone, "chordA" | "chordB">;

export const BOUNDARY_TONE: Record<ChordTone, RunTone> = {
  chordA: "chordABoundary",
  chordB: "chordBBoundary",
};

export const isBoundaryTone = (tone: RunTone): boolean =>
  tone === "chordABoundary" || tone === "chordBBoundary";
