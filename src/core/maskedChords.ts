import { type Bars } from "./barTrust";
import { SILENT_CLASS } from "./chordClasses";

const LOOP_BARS = [2, 4];
const HALVES_PER_BAR = 2;
const LEAST_PASSES = 8;
const LEAST_SHARE = 0.25;
const MOST_ELSEWHERE = 0.05;
const LEAST_RISE = 4;
const SAME_LOOP_SHARE = 0.8;
const CLEAR_LEAD = 2;

interface LoopPlace {
  starts: number[];
  mean: Float64Array;
  shares: Float64Array;
  top: number;
}

interface MaskedChord {
  starts: number[];
  chord: number;
}

const largest = (row: Float64Array): number => row.indexOf(Math.max(...row));

const gapBetween = ({ mean }: LoopPlace, over: number, under: number): number =>
  (mean[over] ?? 0) - (mean[under] ?? 0);

function meanRow(rows: Float64Array[]): Float64Array {
  const sum = new Float64Array(rows[0]?.length ?? 0);
  for (const row of rows) row.forEach((value, i) => (sum[i] = (sum[i] ?? 0) + value));
  return sum.map((value) => value / rows.length);
}

function loopPlaces(heard: Float64Array[], { phase, perBar }: Bars, places: number): LoopPlace[] {
  const half = perBar / HALVES_PER_BAR;
  return Array.from({ length: places }, (_, place) => {
    const starts: number[] = [];
    for (let at = phase + place * half; at + half <= heard.length; at += places * half)
      starts.push(at);
    const passes = starts.map((at) => meanRow(heard.slice(at, at + half)));
    const mean = meanRow(passes);
    const shares = new Float64Array(mean.length);
    for (const pass of passes) {
      const top = largest(pass);
      shares[top] = (shares[top] ?? 0) + 1 / passes.length;
    }
    return { starts, mean, shares, top: largest(mean) };
  });
}

function maskedIn(places: LoopPlace[], at: number): MaskedChord | null {
  const here = places[at];
  if (!here || here.starts.length < LEAST_PASSES || here.top === SILENT_CLASS) return null;
  const others = places.filter((place) => place !== here);
  const sameShare = others.reduce((sum, { shares, top }) => sum + (shares[top] ?? 0), 0);
  if (sameShare / others.length < SAME_LOOP_SHARE) return null;
  const beside = [-1, 1].flatMap((step) => {
    const place = places.at((at + step) % places.length);
    return place?.top === here.top ? [place] : [];
  });
  const rivals = here.shares.map((share, chord) => (chord === here.top ? 0 : share));
  const chord = largest(rivals.slice(0, SILENT_CLASS));
  const isMasked = beside.some(
    (place) =>
      (place.shares[chord] ?? 0) <= MOST_ELSEWHERE &&
      gapBetween(place, here.top, chord) - gapBetween(here, here.top, chord) >= LEAST_RISE,
  );
  return isMasked && (rivals[chord] ?? 0) >= LEAST_SHARE ? { starts: here.starts, chord } : null;
}

function withChord(row: Float64Array, chord: number): Float64Array {
  const lifted = Float64Array.from(row);
  lifted[chord] = Math.max(...row) + CLEAR_LEAD;
  return lifted;
}

export function withMaskedChords(
  rows: Float64Array[],
  heard: Float64Array[],
  bars: Bars,
): Float64Array[] {
  const found = LOOP_BARS.map((loopBars) => {
    const places = loopPlaces(heard, bars, loopBars * HALVES_PER_BAR);
    return places.flatMap((_, at) => maskedIn(places, at) ?? []);
  }).find((masked) => masked.length);
  if (!found) return rows;
  const half = bars.perBar / HALVES_PER_BAR;
  const chordAt = new Map(
    found.flatMap(({ starts, chord }) =>
      starts.flatMap((start) =>
        Array.from({ length: half }, (_, i): [number, number] => [start + i, chord]),
      ),
    ),
  );
  return rows.map((row, slot) => {
    const chord = chordAt.get(slot);
    return chord === undefined ? row : withChord(row, chord);
  });
}
