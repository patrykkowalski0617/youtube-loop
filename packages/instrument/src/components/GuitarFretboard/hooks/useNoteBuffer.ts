import { useMemo } from "react";

import { NO_PAINT } from "../helpers/combinePaint";
import { noteBufferPayload } from "../helpers/noteBufferPayload";
import type {
  FretboardDisplayView,
  FretboardRangeView,
  FretboardShapeState,
  NoteBufferPayload,
} from "../types";

import type { GeneratedShape } from "./useGeneratedShape";
import { useHeldWhile } from "./useHeldWhile";

export const useNoteBuffer = (
  generatedShape: GeneratedShape[][],
  state: FretboardShapeState,
  { shown, played }: FretboardRangeView,
  { visibleStrings, isPlaying, editable, fingeringVariant }: FretboardDisplayView,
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
    [generatedShape, state, shown, played, visibleStrings, editable, fingeringVariant],
  );

  return useHeldWhile(live, isPlaying);
};
