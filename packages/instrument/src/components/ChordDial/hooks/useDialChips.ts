import { useMemo } from "react";

import {
  chipSlots,
  degreeChips,
  type DialChip,
} from "../elements/OuterRing/helpers";
import { useChordDegreeRing } from "./useChordDegreeRing";
import { useChordDial } from "./useChordDial";

export const useDialChips = (): DialChip[] => {
  const outerLabels = useChordDial((s) => s.outerLabels);
  const farLabels = useChordDial((s) => s.farLabels);
  const showsBorrowedChords = useChordDial((s) => s.showsBorrowedChords);
  const degrees = useChordDegreeRing();

  return useMemo(
    () =>
      degreeChips(
        chipSlots(outerLabels, farLabels, showsBorrowedChords),
        degrees,
      ),
    [outerLabels, farLabels, showsBorrowedChords, degrees],
  );
};
