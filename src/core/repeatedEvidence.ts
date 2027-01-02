import { SILENT_CLASS } from "./chordClasses";
import { loopWeights } from "./loopEvidence";
import { meanAround, windowMean } from "./windowMean";

const SOFTNESS = 2;
const LEAST_LIKENESS = 0.5;
const MAX_CONFIDENCE = 3;
const TOLERATED_CLASH = 4;
const CLASH_REACH_SLOTS = 1;

function direction(row: Float64Array): Float64Array {
  const odds = row.map((score) => Math.exp(score / SOFTNESS));
  const length = Math.hypot(...odds);
  return odds.map((value) => value / length);
}

const dot = (a: Float64Array, b: Float64Array): number =>
  a.reduce((sum, value, i) => sum + value * (b[i] ?? 0), 0);

function chordScores(row: Float64Array): Float64Array {
  const chords = row.slice(0, SILENT_CLASS);
  const top = Math.max(...chords);
  return chords.map((score) => score - top);
}

const clashOf = (a: Float64Array, b: Float64Array): number =>
  -Math.max(...a.map((score, i) => score + (b[i] ?? 0)));

function kinshipAt(
  lag: number,
  chords: Float64Array[],
  sounding: number[],
): (slot: number) => number {
  const clashes = chords.slice(lag).map((later, i) => {
    const bothSound = (sounding[i] ?? 0) * (sounding[i + lag] ?? 0);
    return bothSound * clashOf(later, chords[i] ?? later);
  });
  const clash = meanAround(clashes, CLASH_REACH_SLOTS);
  return (slot) => Math.max(0, 1 - clash(slot) / TOLERATED_CLASH);
}

function addTo(target: Float64Array, row: Float64Array, weight: number): void {
  row.forEach((value, i) => (target[i] = (target[i] ?? 0) + weight * value));
}

function soundingShare(row: Float64Array): number {
  const silence = row[SILENT_CLASS] ?? Number.NEGATIVE_INFINITY;
  return 1 / (1 + Math.exp(silence - Math.max(...row.slice(0, SILENT_CLASS))));
}

function likenessAt(lag: number, directions: Float64Array[]): (slot: number) => number {
  const mean = windowMean(
    directions.slice(lag).map((later, i) => dot(later, directions[i] ?? later)),
  );
  return (slot) => Math.max(0, (mean(slot) - LEAST_LIKENESS) / (1 - LEAST_LIKENESS)) ** 2;
}

export function withRepeatedEvidence(rows: Float64Array[], perBar: number): Float64Array[] {
  const directions = rows.map(direction);
  const sums = rows.map((row) => Float64Array.from(row));
  const weights = rows.map(() => 1);
  const sounding = rows.map(soundingShare);
  const chords = rows.map(chordScores);
  const loopWeightAt = loopWeights(rows, perBar);
  for (let lag = perBar; lag < rows.length; lag += perBar) {
    const likeness = likenessAt(lag, directions);
    const loopWeight = loopWeightAt(lag);
    const kinship = kinshipAt(lag, chords, sounding);
    for (let early = 0; early + lag < rows.length; early++) {
      const alike = kinship(early) * Math.max(likeness(early), loopWeight(early));
      const pair = [early, early + lag] as const;
      if (!alike) continue;
      pair.forEach((beat, i) => {
        const partner = pair[1 - i] ?? 0;
        const weight = alike * (sounding[partner] ?? 0);
        const [own, other] = [sums[beat], rows[partner]];
        if (own && other) addTo(own, other, weight);
        weights[beat] = (weights[beat] ?? 0) + weight;
      });
    }
  }
  return sums.map((sum, beat) => {
    const weight = weights[beat] ?? 1;
    return sum.map((value) => (value / weight) * Math.min(MAX_CONFIDENCE, Math.sqrt(weight)));
  });
}
