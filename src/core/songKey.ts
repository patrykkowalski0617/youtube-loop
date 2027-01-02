import { type ChordFamily, type HeardChord } from "./chordNames";

const PITCH_COUNT = 12;
const RELATIVE_MAJOR = 3;
const ROOT_WEIGHT = 1.5;
const TRIADS: Record<ChordFamily, number[]> = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  diminished: [0, 3, 6],
};
const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

export interface TimedChord {
  start: number;
  end: number;
  chord: HeardChord;
  notes?: number[];
}

const mean = (values: number[]): number => values.reduce((sum, v) => sum + v, 0) / values.length;

function correlation(a: number[], b: number[]): number {
  const [meanA, meanB] = [mean(a), mean(b)];
  let shared = 0;
  let ownA = 0;
  let ownB = 0;
  a.forEach((value, i) => {
    const x = value - meanA;
    const y = (b[i] ?? 0) - meanB;
    shared += x * y;
    ownA += x * x;
    ownB += y * y;
  });
  return shared / (Math.sqrt(ownA * ownB) || 1);
}

export function majorTonicOf(chords: TimedChord[]): number {
  const heard = new Array<number>(PITCH_COUNT).fill(0);
  for (const { start, end, chord } of chords)
    for (const interval of TRIADS[chord.family]) {
      const pitch = (chord.root + interval) % PITCH_COUNT;
      heard[pitch] = (heard[pitch] ?? 0) + (end - start) * (interval === 0 ? ROOT_WEIGHT : 1);
    }
  let best = Number.NEGATIVE_INFINITY;
  let tonic = 0;
  for (let root = 0; root < PITCH_COUNT; root++) {
    const fromRoot = heard.map((_, i) => heard[(i + root) % PITCH_COUNT] ?? 0);
    const major = correlation(MAJOR_PROFILE, fromRoot);
    const minor = correlation(MINOR_PROFILE, fromRoot);
    if (major > best) [best, tonic] = [major, root];
    if (minor > best) [best, tonic] = [minor, (root + RELATIVE_MAJOR) % PITCH_COUNT];
  }
  return tonic;
}
