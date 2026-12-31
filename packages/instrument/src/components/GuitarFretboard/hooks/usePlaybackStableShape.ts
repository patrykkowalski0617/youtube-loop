import type { FretboardShapeState } from "../types";
import { useGeneratedShape, type GeneratedShape } from "./useGeneratedShape";
import { useHeldWhile } from "./useHeldWhile";

export const usePlaybackStableShape = (
  state: FretboardShapeState,
  isPlaying: boolean,
  editable: boolean,
): GeneratedShape[][] =>
  useHeldWhile(useGeneratedShape(state, editable), isPlaying);
