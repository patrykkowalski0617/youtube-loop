import { type Bars, placeInBar } from "./barTrust";

const BAR_START_COST = 1.5;
const HALF_BAR_COST = 2.5;
const BEAT_COST = 4.5;
const OFF_BEAT_COST = 6;
const ANY_BEAT_COST = 2;

const indexOfLargest = (values: Float64Array): number =>
  values.reduce((best, value, i) => (value > (values[best] ?? 0) ? i : best), 0);

function changeCost(slot: number, bars: Bars, trust: number): number {
  const place = placeInBar(slot, bars);
  const loose = (cost: number): number => ANY_BEAT_COST + trust * (cost - ANY_BEAT_COST);
  if (place === 0) return loose(BAR_START_COST);
  if (place * 2 === bars.perBar) return loose(HALF_BAR_COST);
  return place % bars.perBeat === 0 ? loose(BEAT_COST) : loose(OFF_BEAT_COST);
}

export function likeliestOnBars(rows: Float64Array[], bars: Bars, trust: number): number[] {
  let scores = new Float64Array(rows[0]?.length ?? 0);
  const origins = rows.map((row, slot) => {
    const top = indexOfLargest(scores);
    const changed = (scores[top] ?? 0) - changeCost(slot, bars, trust);
    const origin = Int16Array.from(scores, (score, i) => (score >= changed ? i : top));
    scores = scores.map((score, i) => Math.max(score, changed) + (row[i] ?? 0) / bars.perBeat);
    return origin;
  });
  let state = indexOfLargest(scores);
  const path: number[] = [];
  for (const origin of origins.reverse()) {
    path.push(state);
    state = origin[state] ?? 0;
  }
  return path.reverse();
}
