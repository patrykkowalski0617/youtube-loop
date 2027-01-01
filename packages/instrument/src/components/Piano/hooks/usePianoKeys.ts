import { useMemo } from "react";

import { DEFAULT_FIRST_NOTE_ID, DEFAULT_NUMBER_OF_KEYS } from "../constants";
import { getPianoKeys } from "../helpers";
import type { PianoProps } from "../types";

export const usePianoKeys = ({
  state,
  firstNoteId = DEFAULT_FIRST_NOTE_ID,
  numberOfKeys = DEFAULT_NUMBER_OF_KEYS,
  showIntervals = false,
  showCandidates = false,
  targetNoteIndices,
  targetState,
}: PianoProps) =>
  useMemo(
    () =>
      getPianoKeys({
        state,
        firstNoteId,
        numberOfKeys,
        showIntervals,
        showCandidates,
        ...(targetNoteIndices !== undefined && { targetNoteIndices }),
        ...(targetState !== undefined && { targetState }),
      }),
    [
      state,
      firstNoteId,
      numberOfKeys,
      showIntervals,
      showCandidates,
      targetNoteIndices,
      targetState,
    ],
  );
