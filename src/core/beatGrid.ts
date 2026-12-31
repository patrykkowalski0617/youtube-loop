import { TIME_DECIMALS } from "./constants";
import { roundToStep } from "./time";
import { type BeatDivision, type BeatGrid } from "./types";

const DEFAULT_BEATS_PER_BAR = 4;
export const BEAT_NUDGE_SECONDS = 0.05;
export const BEAT_DIVISIONS = [1, 2, 4, 8] as const;
const SECONDS_PER_MINUTE = 60;
const MIN_BEATS = 2;

const byValue = (a: number, b: number): number => a - b;

const rounded = (time: number): number => Number(time.toFixed(TIME_DECIMALS));

const median = (values: number[]): number | undefined =>
  [...values].sort(byValue)[Math.floor(values.length / 2)];

function nearestIndex(times: number[], time: number): number {
  let best = -1;
  let bestGap = Number.POSITIVE_INFINITY;
  times.forEach((current, i) => {
    const gap = Math.abs(current - time);
    if (gap < bestGap) [best, bestGap] = [i, gap];
  });
  return best;
}

export function dividedBeats(beats: number[], division: BeatDivision): number[] {
  return beats.flatMap((time, i) => {
    const next = beats[i + 1];
    if (next === undefined) return [time];
    return Array.from({ length: division }, (_, part) =>
      rounded(time + ((next - time) * part) / division),
    );
  });
}

export function snappedTime(grid: BeatGrid | null, time: number, division: BeatDivision): number {
  if (!grid) return time;
  const lines = dividedBeats(grid.beats, division);
  return roundToStep(lines[nearestIndex(lines, time)] ?? time);
}

export const normalizeDivision = (raw: unknown): BeatDivision =>
  BEAT_DIVISIONS.find((division) => division === raw) ?? BEAT_DIVISIONS[0];

export function beatsPerBar(grid: BeatGrid): number {
  const places = grid.downbeats.map((time) => nearestIndex(grid.beats, time));
  const gaps = places.slice(1).map((place, i) => place - (places[i] ?? 0));
  return Math.max(1, median(gaps) ?? DEFAULT_BEATS_PER_BAR);
}

export function barredGrid(beats: number[], first: number, perBar: number): BeatGrid {
  const phase = ((first % perBar) + perBar) % perBar;
  return { beats, downbeats: beats.filter((_, i) => i % perBar === phase) };
}

const firstBarIndex = (grid: BeatGrid): number =>
  Math.max(0, nearestIndex(grid.beats, grid.downbeats[0] ?? 0));

export const withBarStartAt = (grid: BeatGrid, time: number): BeatGrid =>
  barredGrid(grid.beats, nearestIndex(grid.beats, time), beatsPerBar(grid));

export const withBeatsPerBar = (grid: BeatGrid, perBar: number): BeatGrid =>
  barredGrid(grid.beats, firstBarIndex(grid), perBar);

export function halvedGrid(grid: BeatGrid): BeatGrid {
  const first = firstBarIndex(grid);
  const beats = grid.beats.filter((_, i) => (i - first) % 2 === 0);
  if (beats.length < MIN_BEATS) return grid;
  return barredGrid(beats, nearestIndex(beats, grid.beats[first] ?? 0), beatsPerBar(grid));
}

export function doubledGrid(grid: BeatGrid): BeatGrid {
  const beats = grid.beats.flatMap((time, i) => {
    const next = grid.beats[i + 1];
    return next === undefined ? [time] : [time, rounded((time + next) / 2)];
  });
  return barredGrid(beats, firstBarIndex(grid) * 2, beatsPerBar(grid));
}

export function shiftedGrid(grid: BeatGrid, seconds: number): BeatGrid {
  const moved = (time: number): number => rounded(Math.max(0, time + seconds));
  return { beats: grid.beats.map(moved), downbeats: grid.downbeats.map(moved) };
}

export function beatsPerMinute(grid: BeatGrid): number {
  const gap = median(grid.beats.slice(1).map((time, i) => time - (grid.beats[i] ?? 0)));
  return gap ? Math.round(SECONDS_PER_MINUTE / gap) : 0;
}

const timeList = (raw: unknown): number[] =>
  Array.isArray(raw)
    ? raw
        .filter((t): t is number => typeof t === "number" && Number.isFinite(t) && t >= 0)
        .sort(byValue)
    : [];

export function normalizeGrid(raw: unknown): BeatGrid | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { beats, downbeats } = raw as Partial<Record<keyof BeatGrid, unknown>>;
  const list = timeList(beats);
  return list.length < MIN_BEATS ? null : { beats: list, downbeats: timeList(downbeats) };
}
