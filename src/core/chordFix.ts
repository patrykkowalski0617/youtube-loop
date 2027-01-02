import { CHORD_START_TOLERANCE_BARS, MS_PER_SECOND } from "./constants";
import { likelyInBar } from "./likelyChords";
import { type BeatGrid, type FretboardState, type FretPoint } from "./types";

const STAMP_DIGITS = 8;
const FIXED_PREFIX = "c";
const RESUMED_PREFIX = "k";

export const BAR_PARTS = ["whole", "first", "second"] as const;
export type BarPart = (typeof BAR_PARTS)[number];

const HALVES_OF: Record<BarPart, number[]> = { whole: [0, 1], first: [0], second: [1] };

interface Span {
  from: number;
  to: number;
  early: number;
}

const timedId = (prefix: string, time: number): string =>
  prefix + String(Math.round(time * MS_PER_SECOND)).padStart(STAMP_DIGITS, "0");

export const isResumed = ({ id }: FretPoint): boolean => id.startsWith(RESUMED_PREFIX);

function spanOf({ beats, downbeats }: BeatGrid, index: number, part: BarPart): Span | null {
  const from = downbeats[index];
  if (from === undefined) return null;
  const to = downbeats[index + 1] ?? 2 * from - (downbeats[index - 1] ?? 0);
  const inside = beats.filter((beat) => beat >= from && beat < to);
  const middle = inside[Math.ceil(inside.length / 2)] ?? (from + to) / 2;
  const early = (to - from) * CHORD_START_TOLERANCE_BARS;
  if (part === "first") return { from, to: middle, early };
  return { from: part === "second" ? middle : from, to, early };
}

export const partStart = (grid: BeatGrid, index: number, part: BarPart): number | null =>
  spanOf(grid, index, part)?.from ?? null;

const chordsOf = (points: FretPoint[]): FretPoint[] => points.filter(({ state }) => state);

const isInside = ({ time }: FretPoint, { from, to, early }: Span): boolean =>
  time >= from - early && time < to - early;

const soundingAt = (chords: FretPoint[], time: number): FretPoint | undefined =>
  chords.filter((point) => point.time < time).at(-1);

export function chordsInBar(
  grid: BeatGrid,
  points: FretPoint[],
  index: number,
  part: BarPart,
): FretPoint[] {
  const span = spanOf(grid, index, part);
  if (!span) return [];
  const chords = chordsOf(points);
  const opening = soundingAt(chords, span.from + span.early);
  const later = chords.filter((point) => point !== opening && isInside(point, span));
  return opening ? [opening, ...later] : later;
}

export const likelyInPart = (grid: BeatGrid, index: number, part: BarPart): number[] =>
  likelyInBar(grid.heard?.likely ?? [], index, HALVES_OF[part]);

const nameOf = (points: FretPoint[]): string =>
  points.map(({ state }) => `${state?.musicKey} ${state?.baseChordKey}`).join("/");

export function similarBars(
  grid: BeatGrid,
  points: FretPoint[],
  target: number,
  part: BarPart,
  isOwn: (point: FretPoint) => boolean,
): number[] {
  const wholes = grid.downbeats.map((_, i) => nameOf(chordsInBar(grid, points, i, "whole")));
  const parts = grid.downbeats.map((_, i) => chordsInBar(grid, points, i, part));
  const wanted = nameOf(parts[target] ?? []);
  if (!wanted) return [];
  const isLike = (index: number, step: number): boolean => {
    const [own, other] = [wholes[target + step], wholes[index + step]];
    return own === undefined || other === undefined || own === other;
  };
  return parts.flatMap((chords, index) => {
    const isSame = nameOf(chords) === wanted && wholes[index] === wholes[target];
    const isOffered = index !== target && isSame && !chords.some(isOwn);
    return isOffered && isLike(index, -1) && isLike(index, 1) ? [index] : [];
  });
}

function withChordInBar(
  grid: BeatGrid,
  points: FretPoint[],
  index: number,
  part: BarPart,
  state: FretboardState,
): FretPoint[] {
  const span = spanOf(grid, index, part);
  if (!span) return points;
  const chords = chordsOf(points);
  const replaced = new Set(chords.filter((point) => isInside(point, span)));
  const opening = chords.find(({ time }) => Math.abs(time - span.from) < span.early);
  const time = opening?.time ?? span.from;
  const added: FretPoint[] = [{ id: timedId(FIXED_PREFIX, time), time, state }];
  const isFollowed = chords.some((point) => Math.abs(point.time - span.to) <= span.early);
  const resumed = soundingAt(chords, span.to - span.early);
  const isLast = part !== "first" && index === grid.downbeats.length - 1;
  if (resumed && !isFollowed && !isLast)
    added.push({ id: timedId(RESUMED_PREFIX, span.to), time: span.to, state: resumed.state });
  return [...points.filter((point) => !replaced.has(point)), ...added].sort(
    (a, b) => a.time - b.time,
  );
}

export const withChordInBars = (
  grid: BeatGrid,
  points: FretPoint[],
  indexes: number[],
  part: BarPart,
  state: FretboardState,
): FretPoint[] =>
  indexes.reduce((list, index) => withChordInBar(grid, list, index, part, state), points);
