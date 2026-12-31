import { type FretboardShapeState } from "@patryk/instrument/fretboard";
import { toggleShapeNote, toggleTargetNote } from "@patryk/instrument/theory";

import { type FretboardState } from "@/core";

import { boardStateOf } from "./boardState";

export function withShape(state: FretboardState, shapeKey: string, offset: number): FretboardState {
  const next = { ...state, shape: { shapeKey, offset } };
  delete next.customShapePitchClasses;
  return next;
}

export function withNoteToggled(
  state: FretboardState,
  pitchClass: number,
  action: "enable" | "disable",
): FretboardState | null {
  const change = toggleShapeNote(boardStateOf(state), pitchClass, action);
  if (!change?.guitarShapeDataKey || change.semitoneOffsetFromMajorRoot === null) return null;
  const next = withShape(state, change.guitarShapeDataKey, change.semitoneOffsetFromMajorRoot);
  return change.customShapePitchClasses
    ? { ...next, customShapePitchClasses: change.customShapePitchClasses }
    : next;
}

export function withTargetToggled(
  state: FretboardState,
  sharpNoteName: NonNullable<Parameters<typeof toggleTargetNote>[2]>,
): FretboardState | null {
  const board: FretboardShapeState = boardStateOf(state);
  const targetNoteIndices = toggleTargetNote(board, state.targetNoteIndices, sharpNoteName);
  return targetNoteIndices && { ...state, targetNoteIndices };
}
