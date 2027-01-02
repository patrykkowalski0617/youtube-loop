import type { FretboardShapeState } from "../types";

import { type GeneratedShape, useGeneratedShape } from "./useGeneratedShape";
import { useHeldWhile } from "./useHeldWhile";

export const usePlaybackStableShape = (
  state: FretboardShapeState,
  isPlaying: boolean,
  editable: boolean,
): GeneratedShape[][] => useHeldWhile(useGeneratedShape(state, editable), isPlaying);
