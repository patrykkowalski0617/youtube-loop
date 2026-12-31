import { _1, _M2, _m3, _M3, _4, _5, _m6, _M6, _M7 } from "./INTERVAL_SEMITONES";

const SCALE_SHAPES = {
  major: [_1, _M2, _M3, _4, _5, _M6, _M7],
  harmonicMinor: [_1, _M2, _m3, _4, _5, _m6, _M7],
} satisfies Record<string, number[]>;

const shapeFromKeyDegree = (
  shape: keyof typeof SCALE_SHAPES,
  tonicDegree: number,
): number[] =>
  SCALE_SHAPES[shape]
    .map((semitone) => (semitone + tonicDegree) % 12)
    .sort((a, b) => a - b);

/** @internal */
export const SCALE_MASKS = {
  major: shapeFromKeyDegree("major", _1),
  relativeHarmonicMinor: shapeFromKeyDegree("harmonicMinor", _M6),
  parallelHarmonicMinor: shapeFromKeyDegree("harmonicMinor", _1),
} satisfies Record<string, number[]>;

export type ScaleMaskDataKey = keyof typeof SCALE_MASKS;

export const maskAtDegree = (
  mask: ScaleMaskDataKey,
  keyDegree: number,
): number[] =>
  SCALE_MASKS[mask]
    .map((semitone) => (semitone - keyDegree + 12) % 12)
    .sort((a, b) => a - b);
