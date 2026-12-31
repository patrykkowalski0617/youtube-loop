import { createContext, useContext, useMemo } from "react";

import { OUTSIDE_FRETBOARD, stringIndexes } from "../constants";
import type {
  FretboardDisplayView,
  FretboardPosition,
  FretboardRangeView,
  FretboardViewProps,
} from "../types";

const NO_POSITIONS: readonly FretboardPosition[] = [];

export const FretboardRangeContext = createContext<FretboardRangeView | null>(
  null,
);

export const FretboardDisplayContext =
  createContext<FretboardDisplayView | null>(null);

export const useFretboardRange = (): FretboardRangeView => {
  const view = useContext(FretboardRangeContext);
  if (!view) throw new Error(OUTSIDE_FRETBOARD);
  return view;
};

export const useFretboardDisplay = (): FretboardDisplayView => {
  const view = useContext(FretboardDisplayContext);
  if (!view) throw new Error(OUTSIDE_FRETBOARD);
  return view;
};

export const useFretboardViewValues = ({
  range,
  shownRange = range,
  playedRange = range,
  maxSpan = null,
  visibleStrings = stringIndexes,
  showIntervals = false,
  isPlaying = false,
  rangeLocked = false,
  positions = NO_POSITIONS,
  editable = true,
  shapeHidden = false,
  fingeringVariant = null,
  noteEditing = false,
}: FretboardViewProps) => {
  const rangeView = useMemo<FretboardRangeView>(
    () => ({
      asked: range,
      shown: shownRange,
      played: playedRange,
      maxSpan,
      rangeLocked,
      positions,
    }),
    [range, shownRange, playedRange, maxSpan, rangeLocked, positions],
  );
  const displayView = useMemo<FretboardDisplayView>(
    () => ({
      visibleStrings,
      showIntervals,
      isPlaying,
      editable,
      shapeHidden,
      fingeringVariant,
      noteEditing,
    }),
    [
      visibleStrings,
      showIntervals,
      isPlaying,
      editable,
      shapeHidden,
      fingeringVariant,
      noteEditing,
    ],
  );
  return { rangeView, displayView };
};
