import { useLayoutEffect } from "react";

import { type FretboardController } from "../helpers/createFretboardController";
import { noteBufferPayload } from "../helpers/noteBufferPayload";
import type {
  FretboardDisplayView,
  FretboardRangeView,
  FretboardShapeState,
  Paint,
} from "../types";
import type { GeneratedShape } from "./useGeneratedShape";

const NO_PAINT: Paint = new Map();

export const useNoteBufferSync = (
  controller: FretboardController,
  generatedShape: GeneratedShape[][],
  state: FretboardShapeState,
  { shown, played }: FretboardRangeView,
  {
    visibleStrings,
    isPlaying,
    editable,
    fingeringVariant,
  }: FretboardDisplayView,
) => {
  useLayoutEffect(() => {
    if (isPlaying) return;
    controller.getState().show(
      noteBufferPayload(state, generatedShape, NO_PAINT, {
        shown,
        played,
        visibleStrings,
        editable,
        fingeringVariant,
      }),
    );
  }, [
    generatedShape,
    state,
    isPlaying,
    controller,
    shown,
    played,
    visibleStrings,
    editable,
    fingeringVariant,
  ]);
};
