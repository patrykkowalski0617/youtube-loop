import { SILENT_CLASS } from "./chordClasses";
import { windowMean } from "./windowMean";

const SOFTNESS = 2;
const LOWEST_SCORE = -8;
const SURE_MARGIN = 4;
const LEAST_LOOP_BARS = 8;
const LEAST_STRENGTH = 0.65;
const TOLERATED_CLASH = 2.5;
const LOOP_WEIGHT = 2;

interface HeardSlot {
  scores: Float64Array;
  direction: Float64Array;
  sureness: number;
}

function heardSlot(row: Float64Array): HeardSlot {
  const chords = row.slice(0, SILENT_CLASS);
  const top = Math.max(...chords);
  const scores = chords.map((score) => Math.max(LOWEST_SCORE, score - top));
  const odds = scores.map((score) => Math.exp(score / SOFTNESS));
  const length = Math.hypot(...odds);
  const second = [...scores].sort((a, b) => b - a)[1] ?? 0;
  return {
    scores,
    direction: odds.map((value) => value / length),
    sureness: Math.min(SURE_MARGIN, -second) / SURE_MARGIN,
  };
}

function strengthAt(lag: number, slots: HeardSlot[]): number {
  let agreement = 0;
  let total = 0;
  slots.slice(lag).forEach((later, i) => {
    const early = slots[i] ?? later;
    const weight = early.sureness * later.sureness;
    const alike = early.direction.reduce((sum, v, k) => sum + v * (later.direction[k] ?? 0), 0);
    agreement += weight * alike;
    total += weight;
  });
  const mean = total ? agreement / total : 0;
  return Math.max(0, (mean - LEAST_STRENGTH) / (1 - LEAST_STRENGTH));
}

function clashOf(a: HeardSlot, b: HeardSlot): number {
  let best = Number.NEGATIVE_INFINITY;
  a.scores.forEach((score, i) => (best = Math.max(best, score + (b.scores[i] ?? 0))));
  return -best;
}

export function loopWeights(
  rows: Float64Array[],
  perBar: number,
): (lag: number) => (slot: number) => number {
  const slots = rows.map(heardSlot);
  return (lag) => {
    const isLongEnough = rows.length - lag > LEAST_LOOP_BARS * perBar;
    const strength = isLongEnough ? strengthAt(lag, slots) : 0;
    if (!strength) return () => 0;
    const clash = windowMean(slots.slice(lag).map((later, i) => clashOf(later, slots[i] ?? later)));
    return (slot) => LOOP_WEIGHT * strength * Math.max(0, 1 - clash(slot) / TOLERATED_CLASH);
  };
}
