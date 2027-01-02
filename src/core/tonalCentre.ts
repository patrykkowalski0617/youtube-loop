import { CENTRE_KINDS, type CentreKind, type TonalCentre } from "./centreKinds";
import { type ChordFamily } from "./chordNames";

const PITCH_COUNT = 12;
const FIFTH = 7;
const FOURTH = 5;
const ROW_REACH_SECONDS = 0.35;
const FOREIGN_NOTE_COST = 0.4;
const HOME_GAIN = 0.4;
const ROW_START_GAIN = 2;
const FROM_DOMINANT_GAIN = 0.5;
const FROM_SUBDOMINANT_GAIN = 0.25;
const LAST_CHORD_GAIN = 1;
const LEADING_NOTE_GAIN = 1;
const CHORDS_NEARBY = 4;
const KEY_CHANGE_COST = 6;
const TRIADS: Record<ChordFamily, number[]> = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  diminished: [0, 3, 6],
};

export interface SoundingChord {
  start: number;
  end: number;
  root: number;
  family: ChordFamily;
}

export interface CentreSpan {
  start: number;
  end: number;
  centre: TonalCentre;
}

interface Song {
  chords: SoundingChord[];
  rowStarts: number[];
  barSeconds: number;
}

const above = (root: number, tonic: number): number => (root - tonic + PITCH_COUNT) % PITCH_COUNT;

const isHome = ({ root, family }: SoundingChord, { tonic, home }: CentreKind): boolean =>
  root === tonic && family === home;

const isMinorDominant = ({ root, family }: SoundingChord, { tonic, home }: CentreKind): boolean =>
  home === "minor" && family === "major" && above(root, tonic) === FIFTH;

function foreignNotes(chord: SoundingChord, kind: CentreKind): number {
  if (isMinorDominant(chord, kind)) return 0;
  return TRIADS[chord.family].filter(
    (interval) => !kind.scale.includes(above(chord.root + interval, kind.tonic)),
  ).length;
}

function arrivalGain(before: SoundingChord | undefined, { tonic }: CentreKind): number {
  if (!before) return 0;
  const from = above(before.root, tonic);
  if (from === FIFTH && before.family === "major") return FROM_DOMINANT_GAIN;
  return from === FOURTH ? FROM_SUBDOMINANT_GAIN : 0;
}

function evidence({ chords, rowStarts, barSeconds }: Song): number[][] {
  return chords.map((chord, i) => {
    const bars = (chord.end - chord.start) / barSeconds;
    const isNearChord = (time: number): boolean => Math.abs(time - chord.start) < ROW_REACH_SECONDS;
    const next = chords[i + 1];
    const nearby = chords.slice(Math.max(0, i - CHORDS_NEARBY), i + CHORDS_NEARBY + 1);
    const opensRow = i === 0 || rowStarts.some(isNearChord);
    return CENTRE_KINDS.map((kind) => {
      const heard = Math.min(1, bars);
      const fit = -FOREIGN_NOTE_COST * foreignNotes(chord, kind) * heard;
      const rarity = -kind.rarity * bars;
      const isUnresolved = !next || !isHome(next, kind);
      const leads =
        isMinorDominant(chord, kind) && isUnresolved && nearby.some((other) => isHome(other, kind));
      const leading = leads ? LEADING_NOTE_GAIN * heard : 0;
      if (!isHome(chord, kind)) return fit + rarity + leading;
      const opening = opensRow ? ROW_START_GAIN : 0;
      const closing = i === chords.length - 1 ? LAST_CHORD_GAIN : 0;
      const arrival = arrivalGain(chords[i - 1], kind);
      return fit + rarity + HOME_GAIN * heard + opening + closing + arrival;
    });
  });
}

const indexOfLargest = (values: number[]): number => values.indexOf(Math.max(...values));

function likeliestPath(rows: number[][]): number[] {
  let scores = CENTRE_KINDS.map(() => 0);
  const origins = rows.map((row) => {
    const top = indexOfLargest(scores);
    const changed = (scores[top] ?? 0) - KEY_CHANGE_COST;
    const origin = scores.map((score, i) => (score >= changed ? i : top));
    scores = scores.map((score, i) => Math.max(score, changed) + (row[i] ?? 0));
    return origin;
  });
  let state = indexOfLargest(scores);
  return origins
    .reverse()
    .map((origin) => {
      const current = state;
      state = origin[current] ?? 0;
      return current;
    })
    .reverse();
}

export function tonalCentres(song: Song): CentreSpan[] {
  const rows = evidence(song);
  const path = likeliestPath(rows);
  const edges = path.flatMap((kind, i) => (kind === path[i - 1] ? [] : [i]));
  return edges.flatMap((first, i) => {
    const end = edges[i + 1] ?? path.length;
    const [opening, closing] = [song.chords[first], song.chords[end - 1]];
    const kind = CENTRE_KINDS[path[first] ?? 0];
    if (!opening || !closing || !kind) return [];
    return [
      {
        start: opening.start,
        end: closing.end,
        centre: kind.centre,
      },
    ];
  });
}

export const centreAt = (spans: CentreSpan[], time: number): CentreSpan | null =>
  spans.filter(({ start }) => start <= time).at(-1) ?? spans[0] ?? null;
