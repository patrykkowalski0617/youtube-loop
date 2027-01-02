export const HEAD_NAMES = ["triad", "bass", "seventh", "ninth", "eleventh", "thirteenth"] as const;
export const HEAD_WIDTHS = [73, 13, 4, 4, 3, 3];

export interface ChordWork {
  samples: Float32Array;
  tuning: number;
}

export type ChordWorkResult = { heads: Float32Array[]; notes: Float32Array } | { failure: string };
