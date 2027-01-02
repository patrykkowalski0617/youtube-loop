import { CHORD_START_TOLERANCE_BARS } from "./constants";
import { type TimedChord } from "./songKey";

const LONGEST_ROW_BARS = 8;
const EVEN_ROW_BARS = 4;
const SHORT_ROW_BARS = 4;
const ROW_COST = 1.2;
const PAIR_ROW_COST = 0.45;
const ODD_ROW_COST = 0.675;
const SHORT_ROW_COST = 1.5;
const HELD_START_COST = 0.1;
const SOUND_WEIGHT = 1.5;
const CLEAR_SOUND_CHANGE = 1;
const KEPT_LAYOUTS = 40;
const KEPT_START_CHANGE = 0.2;

interface Row {
  start: number;
  length: number;
}

interface Layout {
  score: number;
  row: Row | null;
  before: Layout | null;
}

export interface NamedBar {
  name: string;
  held: boolean;
}

export function namedBars(bars: number[], chords: TimedChord[]): NamedBar[] {
  const early = ((bars[1] ?? 0) - (bars[0] ?? 0)) * CHORD_START_TOLERANCE_BARS;
  return bars.map((time, bar) => {
    const end = (bars[bar + 1] ?? Number.POSITIVE_INFINITY) - early;
    const inside = chords.filter(({ start }) => start >= time - early && start < end);
    const carried = chords.filter(({ start }) => start < time - early).at(-1);
    const startsHere = inside[0] && inside[0].start < time + early;
    const sounding = carried && !startsHere ? [carried, ...inside] : inside;
    const name = sounding.map(({ chord }) => `${chord.root}${chord.family}`).join("/");
    return { name, held: !inside.length };
  });
}

function lengthCost(length: number): number {
  const short = length < SHORT_ROW_BARS ? SHORT_ROW_COST : 0;
  if (length % EVEN_ROW_BARS === 0) return ROW_COST + short;
  return ROW_COST + short + (length % 2 === 0 ? PAIR_ROW_COST : ODD_ROW_COST);
}

function sameBars(bars: NamedBar[], a: number, b: number, length: number): number {
  let same = 0;
  for (let i = 0; i < length; i++) {
    const name = bars[a + i]?.name;
    if (name && name === bars[b + i]?.name) same++;
  }
  return same;
}

function likenessToEarlier(bars: NamedBar[], layout: Layout, { start, length }: Row): number {
  let best = 0;
  for (let at: Layout | null = layout; at; at = at.before)
    if (at.row?.length === length)
      best = Math.max(best, sameBars(bars, start, at.row.start, length));
  return best;
}

const byScore = (a: Layout, b: Layout): number => b.score - a.score;

function rowsOf(layout: Layout | undefined): number[] {
  const starts: number[] = [];
  for (let at: Layout | null = layout ?? null; at; at = at.before)
    if (at.row) starts.push(at.row.start);
  return starts.reverse();
}

export function rowStarts(
  bars: NamedBar[],
  soundChange: number[],
  chosen: number[] = [],
): number[] {
  const layouts = Array.from({ length: bars.length + 1 }, (): Layout[] => []);
  layouts[0]?.push({ score: 0, row: null, before: null });
  bars.forEach(({ held }, start) => {
    const change = Math.min(1, (soundChange[start] ?? 0) / CLEAR_SOUND_CHANGE);
    const welcome = SOUND_WEIGHT * change - (held ? HELD_START_COST : 0);
    const kept = (layouts[start] ?? []).sort(byScore).slice(0, KEPT_LAYOUTS);
    const edge = Math.min(bars.length, ...chosen.filter((bar) => bar > start));
    const longest = Math.min(LONGEST_ROW_BARS, edge - start);
    for (const before of kept)
      for (let length = 1; length <= longest; length++) {
        const row = { start, length };
        const gain = likenessToEarlier(bars, before, row) + welcome - lengthCost(length);
        layouts[start + length]?.push({ score: before.score + gain, row, before });
      }
  });
  return rowsOf(layouts[bars.length]?.sort(byScore)[0]);
}

export function rowStartsWith(bars: NamedBar[], heard: number[], chosen: number[]): number[] {
  const known = new Set(heard);
  const changes = bars.map((_, bar) => (known.has(bar) ? KEPT_START_CHANGE : 0));
  return rowStarts(bars, changes, chosen);
}
