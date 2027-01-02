import { type Bars, placeInBar } from "./barTrust";
import { likeliestPath } from "./likeliestPath";

const BAR_START_COST = 1.5;
const HALF_BAR_COST = 2.5;
const BEAT_COST = 4.5;
const OFF_BEAT_COST = 6;
const ANY_BEAT_COST = 2;

function changeCost(slot: number, bars: Bars, trust: number): number {
  const place = placeInBar(slot, bars);
  const loose = (cost: number): number => ANY_BEAT_COST + trust * (cost - ANY_BEAT_COST);
  if (place === 0) return loose(BAR_START_COST);
  if (place * 2 === bars.perBar) return loose(HALF_BAR_COST);
  return place % bars.perBeat === 0 ? loose(BEAT_COST) : loose(OFF_BEAT_COST);
}

export const likeliestOnBars = (rows: Float64Array[], bars: Bars, trust: number): number[] =>
  likeliestPath(
    rows.map((row) => row.map((score) => score / bars.perBeat)),
    (best, slot) => best - changeCost(slot, bars, trust),
  );
