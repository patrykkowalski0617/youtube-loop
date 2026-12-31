import type { ChordDegree } from "#utils";

import type { ChipSlot } from "./chipSlots";
import { pairByNearest } from "./pairByNearest";

export interface DialChip extends ChipSlot {
  id: number;
  degree: ChordDegree | null;
}

export const degreeChips = (
  chips: ChipSlot[],
  degrees: Map<number, ChordDegree>,
): DialChip[] => {
  const base = chips.map((chip) => ({ ...chip, id: chip.slot, degree: null }));

  if (degrees.size === 0) return base;

  const paired = pairByNearest(
    chips.map(({ slot }) => slot),
    [...degrees.keys()],
  );

  return base.map((chip) => {
    const degree = degrees.get(paired.get(chip.slot) ?? -1);

    if (!degree) return chip;

    return {
      ...chip,
      slot: degree.physicalIndex,
      label: degree.interval,
      degree,
    };
  });
};
