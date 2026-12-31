import { useMemo } from "react";

import { chipSlots, type ChipSlot } from "../elements/OuterRing/helpers";
import { useChordDial } from "./useChordDial";

export interface DialChip extends ChipSlot {
  id: number;
}

export const useDialChips = (): DialChip[] => {
  const outerLabels = useChordDial((s) => s.outerLabels);
  const farLabels = useChordDial((s) => s.farLabels);
  const showsBorrowedChords = useChordDial((s) => s.showsBorrowedChords);

  return useMemo(
    () =>
      chipSlots(outerLabels, farLabels, showsBorrowedChords).map((chip) => ({
        ...chip,
        id: chip.slot,
      })),
    [outerLabels, farLabels, showsBorrowedChords],
  );
};
