import {
  _1,
  _4,
  _5,
  _m2,
  _M2,
  _m3,
  _M3,
  _m6,
  _M6,
  _m7,
  _M7,
  _T,
} from "./INTERVAL_SEMITONES";
import { maskAtDegree, type ScaleMaskDataKey } from "./SCALE_MASKS";

export type ScaleMode = {
  mask: ScaleMaskDataKey;
  keyDegree: number;
  perfectConsonances: number[];
  guideTones: number[];
  color: number[];
  avoidNotes: number[];
};

export type SemitoneScale = ScaleMode & {
  template: number[];
};

const SCALE_MODES = {
  lydianScale: {
    mask: "major",
    keyDegree: _4,
    perfectConsonances: [_1, _5],
    guideTones: [_M3, _M7],
    color: [_M2, _T, _M6],
    avoidNotes: [],
  },
  ionianScale: {
    mask: "major",
    keyDegree: _1,
    perfectConsonances: [_1, _5],
    guideTones: [_M3, _M7],
    color: [_M2, _M6],
    avoidNotes: [_4],
  },
  mixolydianScale: {
    mask: "major",
    keyDegree: _5,
    perfectConsonances: [_1, _5],
    guideTones: [_M3, _m7],
    color: [_M2, _M6],
    avoidNotes: [_4],
  },
  dorianScale: {
    mask: "major",
    keyDegree: _M2,
    perfectConsonances: [_1, _5],
    guideTones: [_m3, _m7],
    color: [_M2, _4],
    avoidNotes: [_M6],
  },
  aeolianScale: {
    mask: "major",
    keyDegree: _M6,
    perfectConsonances: [_1, _5],
    guideTones: [_m3, _m7],
    color: [_M2, _4],
    avoidNotes: [_m6],
  },
  harmonicMinorScale: {
    mask: "relativeHarmonicMinor",
    keyDegree: _M6,
    perfectConsonances: [_1, _5],
    guideTones: [_m3, _M7],
    color: [_M2, _4],
    avoidNotes: [_m6],
  },
  phrygianScale: {
    mask: "major",
    keyDegree: _M3,
    perfectConsonances: [_1, _5],
    guideTones: [_m3, _m7],
    color: [_4],
    avoidNotes: [_m2, _m6],
  },
  phrygianDominantScale: {
    mask: "relativeHarmonicMinor",
    keyDegree: _M3,
    perfectConsonances: [_1, _5],
    guideTones: [_M3, _m7],
    color: [_m2, _m6],
    avoidNotes: [_4],
  },
  locrianScale: {
    mask: "major",
    keyDegree: _M7,
    perfectConsonances: [_1],
    guideTones: [_m3, _m7],
    color: [_4, _T, _m6],
    avoidNotes: [_m2],
  },
  ultralocrianScale: {
    mask: "parallelHarmonicMinor",
    keyDegree: _M7,
    perfectConsonances: [_1],
    guideTones: [_m3, _M6],
    color: [_T, _m6],
    avoidNotes: [_m2, _M3],
  },
} satisfies Record<string, ScaleMode>;

export const SCALE_SEMITONE_TEMPLATES = Object.fromEntries(
  Object.entries(SCALE_MODES).map(([key, mode]) => [
    key,
    { ...mode, template: maskAtDegree(mode.mask, mode.keyDegree) },
  ]),
) as { [K in keyof typeof SCALE_MODES]: SemitoneScale };

export type ScaleSemitoneTemplateDataKey =
  keyof typeof SCALE_SEMITONE_TEMPLATES;
