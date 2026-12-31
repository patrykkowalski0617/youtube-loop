import { IONIAN_ACTIVE_INDICES } from "#components/ChordDial/constants";

export interface ChipSlot {
  slot: number;
  label: string;
  isBorrowed: boolean;
}

export const chipSlots = (
  outerLabels: Record<number, string>,
  farLabels: Record<number, string>,
  showsBorrowedChords: boolean,
): ChipSlot[] =>
  IONIAN_ACTIVE_INDICES.flatMap((slot) => {
    const borrowedLabel = showsBorrowedChords ? farLabels[slot] : undefined;
    const label = borrowedLabel ?? outerLabels[slot];

    if (label === undefined) return [];

    return [{ slot, label, isBorrowed: borrowedLabel !== undefined }];
  });
