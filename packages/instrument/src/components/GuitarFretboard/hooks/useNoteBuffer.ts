import { useMemo } from "react";

import { noteBufferPayload } from "../helpers/noteBufferPayload";
import type {
  FretboardDisplayView,
  FretboardRangeView,
  FretboardShapeState,
  NoteBufferPayload,
  Paint,
} from "../types";
import type { GeneratedShape } from "./useGeneratedShape";
import { useHeldWhile } from "./useHeldWhile";

const NO_PAINT: Paint = new Map();

export const useNoteBuffer = (
  generatedShape: GeneratedShape[][],
  state: FretboardShapeState,
  { shown, played }: FretboardRangeView,
  {
    visibleStrings,
    isPlaying,
    editable,
    fingeringVariant,
  }: FretboardDisplayView,
): NoteBufferPayload => {
  const live = useMemo(
    () =>
      noteBufferPayload(state, generatedShape, NO_PAINT, {
        shown,
        played,
        visibleStrings,
        editable,
        fingeringVariant,
      }),
    [
      generatedShape,
      state,
      shown,
      played,
      visibleStrings,
      editable,
      fingeringVariant,
    ],
  );

  return useHeldWhile(live, isPlaying);
};
