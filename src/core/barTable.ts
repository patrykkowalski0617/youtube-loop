import { nearestIndex } from "./beatGrid";
import { CHORD_START_TOLERANCE_BARS } from "./constants";
import { indexOfLargest } from "./likeliestPath";
import { rowStartsWith } from "./rowLayout";
import { type BeatGrid, type FretPoint } from "./types";

const HELD_BEFORE_WEIGHT = 0.5;

export const LONGEST_ROW = 8;
export const ROW_LENGTHS = ["auto", 4, 8] as const;
export type RowLength = (typeof ROW_LENGTHS)[number];

export interface ChordBar {
  index: number;
  start: number;
  chords: FretPoint[];
  held: boolean;
}

export type BarRow = (ChordBar | null)[];

export function tableGrid(grid: BeatGrid | null, points: FretPoint[]): BeatGrid | null {
  if (grid) return grid;
  const times = points.filter(({ state }) => state).map(({ time }) => time);
  return times.length ? { beats: times, downbeats: times } : null;
}

export const hasHalves = ({ beats, downbeats }: BeatGrid): boolean =>
  beats.length > downbeats.length;

export function chordBars({ downbeats }: BeatGrid, points: FretPoint[]): ChordBar[] {
  const chords = points.filter(({ state }) => state);
  const early = ((downbeats[1] ?? 0) - (downbeats[0] ?? 0)) * CHORD_START_TOLERANCE_BARS;
  let next = 0;
  return downbeats.map((downbeat, index) => {
    const first = next;
    const end = (downbeats[index + 1] ?? Number.POSITIVE_INFINITY) - early;
    while ((chords[next]?.time ?? Number.POSITIVE_INFINITY) < end) next++;
    const inside = chords.slice(first, next);
    const carried = chords[first - 1];
    const opening = inside[0];
    const startsHere = opening && opening.time < downbeat + early;
    return {
      index,
      start: startsHere ? opening.time : downbeat,
      chords: carried && !startsHere ? [carried, ...inside] : inside,
      held: !inside.length,
    };
  });
}

function busiestPlace(bars: ChordBar[], length: number): number {
  const scores = new Array<number>(length).fill(0);
  bars.forEach(({ held }, i) => {
    if (held) return;
    const afterHeld = bars[i - 1]?.held && bars[i - 1]?.chords.length;
    scores[i % length] = (scores[i % length] ?? 0) + 1 + (afterHeld ? HELD_BEFORE_WEIGHT : 0);
  });
  return indexOfLargest(scores);
}

const rowStart = (grid: BeatGrid, bars: ChordBar[], length: number): number =>
  grid.heard
    ? Math.max(0, nearestIndex(grid.downbeats, grid.heard.phrase)) % length
    : busiestPlace(bars, length);

function evenRows(bars: ChordBar[], length: number, start: number): BarRow[] {
  const padding = (length - start) % length;
  const cells: BarRow = [...new Array<null>(padding).fill(null), ...bars];
  return Array.from({ length: Math.ceil(cells.length / length) }, (_, row) =>
    cells.slice(row * length, (row + 1) * length),
  );
}

const named = ({ chords, held }: ChordBar) => ({
  name: chords.map(({ state }) => `${state?.musicKey} ${state?.baseChordKey}`).join("/"),
  held,
});

function cutRows(bars: ChordBar[], starts: number[], length: number): BarRow[] {
  const edges = [...new Set([...starts, bars.length])];
  return edges
    .slice(0, -1)
    .flatMap((from, i) => evenRows(bars.slice(from, edges[i + 1]), length, 0));
}

function songRows(grid: BeatGrid, bars: ChordBar[], times: number[], chosen: number[]): BarRow[] {
  const heard = times.map((time) => nearestIndex(grid.downbeats, time));
  const starts = chosen.length ? rowStartsWith(bars.map(named), heard, chosen) : heard;
  return cutRows(bars, [0, ...starts], LONGEST_ROW);
}

export function barRows(
  grid: BeatGrid,
  bars: ChordBar[],
  choice: RowLength,
  chosenTimes: number[],
): BarRow[] {
  const heard = grid.heard?.rows ?? [];
  const length = choice === "auto" ? LONGEST_ROW : choice;
  const chosen = chosenTimes
    .map((time) => nearestIndex(grid.downbeats, time))
    .sort((a, b) => a - b);
  const first = chosen[0] ?? bars.length;
  const start = chosen.length ? first % length : rowStart(grid, bars, length);
  const rows =
    choice === "auto" && heard.length
      ? songRows(grid, bars, heard, chosen)
      : [...evenRows(bars.slice(0, first), length, start), ...cutRows(bars, chosen, length)];
  const opening = rows.findIndex((row) => row.some((bar) => bar?.chords.length));
  return rows.slice(Math.max(0, opening));
}

export function barAt(bars: ChordBar[], time: number): number {
  let low = 0;
  let high = bars.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if ((bars[middle]?.start ?? 0) <= time) low = middle + 1;
    else high = middle;
  }
  return low - 1;
}
