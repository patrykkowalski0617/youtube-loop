import { useMemo } from "react";

import { type ChordDegree, getChordDegrees } from "#utils";

import { baseChordKeyForSlot, resolveBaseChordKey } from "../helpers";
import { useHoveredChordSlot } from "./useHoveredChordSlot";
import { useChordDial } from "./useChordDial";
import { useChordDialView } from "./useChordDialView";

export type ChordDegreeRing = Map<number, ChordDegree>;

const NO_DEGREES: ChordDegreeRing = new Map();

export const useChordDegreeRing = (): ChordDegreeRing => {
  const hoveredSlot = useHoveredChordSlot();
  const showsBorrowedChords = useChordDial((s) => s.showsBorrowedChords);
  const { mode: activeMode } = useChordDialView();

  return useMemo(() => {
    if (hoveredSlot === null) return NO_DEGREES;

    const baseChordKey = baseChordKeyForSlot(hoveredSlot, showsBorrowedChords);
    if (!baseChordKey) return NO_DEGREES;

    return new Map(
      getChordDegrees(resolveBaseChordKey(baseChordKey, activeMode)).map(
        (degree) => [degree.physicalIndex, degree],
      ),
    );
  }, [hoveredSlot, showsBorrowedChords, activeMode]);
};
