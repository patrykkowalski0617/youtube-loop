import { createContext, useContext, useMemo } from "react";

import { OUTSIDE_FRETBOARD } from "../constants";

import type { FretboardMarks, Paint } from "../types";

const NONE: readonly never[] = [];
const NO_PAINT: Paint = new Map();

export const FretboardMarksContext = createContext<FretboardMarks | null>(
  null,
);

export const useFretboardMarks = (): FretboardMarks => {
  const marks = useContext(FretboardMarksContext);
  if (!marks) throw new Error(OUTSIDE_FRETBOARD);
  return marks;
};

export const useFretboardMarksValue = ({
  paint = NO_PAINT,
  lockedNoteIds = NONE,
  hoverNoteId = null,
}: Partial<FretboardMarks> = {}): FretboardMarks =>
  useMemo(
    () => ({ paint, lockedNoteIds, hoverNoteId }),
    [paint, lockedNoteIds, hoverNoteId],
  );
