export const PITCH_COUNT = 12;
export const MINOR_THIRD = 3;

export const CHORD_FAMILIES = ["major", "minor", "diminished"] as const;
export type ChordFamily = (typeof CHORD_FAMILIES)[number];

export const TRIADS: Record<ChordFamily, number[]> = {
  major: [0, 4, 7],
  minor: [0, MINOR_THIRD, 7],
  diminished: [0, MINOR_THIRD, 6],
};
