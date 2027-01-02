import { TIME_DECIMALS } from "./constants";
import { roundToStep } from "./time";
import { type BeatGrid, type HeardMark } from "./types";

const DEFAULT_BEATS_PER_BAR = 4;
const MIN_BEATS = 2;

const byValue = (a: number, b: number): number => a - b;

const rounded = (time: number): number => Number(time.toFixed(TIME_DECIMALS));

const median = (values: number[]): number | undefined =>
  [...values].sort(byValue)[Math.floor(values.length / 2)];

export function nearestIndex(times: number[], time: number): number {
  let best = -1;
  let bestGap = Number.POSITIVE_INFINITY;
  times.forEach((current, i) => {
    const gap = Math.abs(current - time);
    if (gap < bestGap) [best, bestGap] = [i, gap];
  });
  return best;
}

export function dividedBeats(beats: number[], division: number): number[] {
  return beats.flatMap((time, i) => {
    const next = beats[i + 1];
    if (next === undefined) return [time];
    return Array.from({ length: division }, (_, part) =>
      rounded(time + ((next - time) * part) / division),
    );
  });
}

export function snappedTime(grid: BeatGrid | null, time: number): number {
  if (!grid) return time;
  return roundToStep(grid.beats[nearestIndex(grid.beats, time)] ?? time);
}

export function beatsPerBar(grid: BeatGrid): number {
  const places = grid.downbeats.map((time) => nearestIndex(grid.beats, time));
  const gaps = places.slice(1).map((place, i) => place - (places[i] ?? 0));
  return Math.max(1, median(gaps) ?? DEFAULT_BEATS_PER_BAR);
}

export function barredGrid(beats: number[], first: number, perBar: number): BeatGrid {
  const phase = ((first % perBar) + perBar) % perBar;
  return { beats, downbeats: beats.filter((_, i) => i % perBar === phase) };
}

const timeList = (raw: unknown): number[] =>
  Array.isArray(raw)
    ? raw
        .filter((t): t is number => typeof t === "number" && Number.isFinite(t) && t >= 0)
        .sort(byValue)
    : [];

const isChordList = (raw: unknown): raw is number[] =>
  Array.isArray(raw) && raw.every((state) => Number.isInteger(state));

function normalizeMark(raw: unknown): HeardMark | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { version, phrase, rows, likely } = raw as Partial<Record<keyof HeardMark, unknown>>;
  if (typeof version !== "number" || typeof phrase !== "number") return null;
  const isKnown = Array.isArray(likely) && likely.every(isChordList);
  return { version, phrase, rows: timeList(rows), ...(isKnown && { likely }) };
}

export const withMark = (grid: BeatGrid, mark: HeardMark | null | undefined): BeatGrid =>
  mark ? { ...grid, heard: mark } : grid;

export function normalizeGrid(raw: unknown): BeatGrid | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { beats, downbeats, heard } = raw as Partial<Record<keyof BeatGrid, unknown>>;
  const list = timeList(beats);
  if (list.length < MIN_BEATS) return null;
  return withMark({ beats: list, downbeats: timeList(downbeats) }, normalizeMark(heard));
}
