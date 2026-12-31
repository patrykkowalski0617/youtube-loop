import { createContext, useContext, useMemo } from "react";

import { OUTSIDE_FRETBOARD } from "../constants";
import type { FretboardShapeState } from "../types";

export const FretboardShapeContext = createContext<FretboardShapeState | null>(
  null,
);

export const useFretboardShape = (): FretboardShapeState => {
  const state = useContext(FretboardShapeContext);
  if (!state) throw new Error(OUTSIDE_FRETBOARD);
  return state;
};

export const useFretboardShapeValue = ({
  unifiedMusicKeysDataKey,
  baseChordDataKey,
  guitarShapeDataKey,
  semitoneOffsetFromMajorRoot,
  customShapePitchClasses = null,
}: FretboardShapeState): FretboardShapeState =>
  useMemo(
    () => ({
      unifiedMusicKeysDataKey,
      baseChordDataKey,
      guitarShapeDataKey,
      semitoneOffsetFromMajorRoot,
      customShapePitchClasses,
    }),
    [
      unifiedMusicKeysDataKey,
      baseChordDataKey,
      guitarShapeDataKey,
      semitoneOffsetFromMajorRoot,
      customShapePitchClasses,
    ],
  );
