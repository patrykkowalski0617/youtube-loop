import { useCallback } from "react";

import { getInitialShift, resolveBaseChordKey, baseChordKeyForSlot } from "../helpers";
import { useChordDial } from "./useChordDial";
import { useChordDialView } from "./useChordDialView";

export function useSelectedChip() {
  const { musicKey, mode, selectedChord } = useChordDialView();
  const onSavedKey = useChordDial(
    (s) => s.innerRingShift === getInitialShift(musicKey),
  );

  return useCallback(
    (slot: number, isBorrowed: boolean) => {
      if (selectedChord === null || musicKey === null || !onSavedKey)
        return false;
      const chord = baseChordKeyForSlot(slot, isBorrowed);
      return (
        chord !== undefined &&
        resolveBaseChordKey(chord, mode) === selectedChord
      );
    },
    [musicKey, mode, selectedChord, onSavedKey],
  );
}
