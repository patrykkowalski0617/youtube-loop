import { type Attack } from "./attacks";
import { chordNamed, isSameChord } from "./chordNames";
import { PITCH_HOP, PITCH_SAMPLE_RATE } from "./constantQ";
import { type TimedChord } from "./songKey";

const CHANGE_COST = 30;
const STRONG_ATTACK_DISCOUNT = 10;
const MIN_CHORD_SECONDS = 0.25;
const FRAMES_PER_SECOND = PITCH_SAMPLE_RATE / PITCH_HOP;
const NOT_USED = -1;

export interface ChordOdds {
  frames: number;
  heads: { width: number; logs: Float32Array }[];
}

export interface ChordDictionary {
  labels: string[];
  heads: number[][];
}

interface Span {
  start: number;
  end: number;
}

interface Stretch extends Span {
  strength: number;
}

function stretchesBetween(attacks: Attack[], duration: number): Stretch[] {
  const cuts = [{ time: 0, strength: 0 }, ...attacks];
  return cuts.map(({ time, strength }, i) => ({
    start: time,
    end: cuts[i + 1]?.time ?? duration,
    strength,
  }));
}

export function labelScores(
  { start, end }: Span,
  odds: ChordOdds,
  dictionary: ChordDictionary,
): Float64Array {
  const first = Math.min(odds.frames - 1, Math.ceil(start * FRAMES_PER_SECOND));
  const last = Math.max(first + 1, Math.min(odds.frames, Math.ceil(end * FRAMES_PER_SECOND)));
  const sums = odds.heads.map(({ width, logs }) => {
    const sum = new Float64Array(width);
    for (let frame = first; frame < last; frame++)
      for (let i = 0; i < width; i++)
        sum[i] = (sum[i] ?? 0) + (logs[frame * width + i] ?? 0) / (last - first);
    return sum;
  });
  return Float64Array.from(dictionary.heads, (choice) =>
    choice.reduce(
      (total, index, head) => (index === NOT_USED ? total : total + (sums[head]?.[index] ?? 0)),
      0,
    ),
  );
}

const indexOfLargest = (values: Float64Array): number =>
  values.reduce((best, value, i) => (value > (values[best] ?? 0) ? i : best), 0);

function likeliestChain(
  stretches: Stretch[],
  odds: ChordOdds,
  dictionary: ChordDictionary,
): number[] {
  let scores = new Float64Array(dictionary.labels.length);
  const origins: Int16Array[] = [];
  for (const stretch of stretches) {
    const top = indexOfLargest(scores);
    const changed = (scores[top] ?? 0) - CHANGE_COST + STRONG_ATTACK_DISCOUNT * stretch.strength;
    const frames = (stretch.end - stretch.start) * FRAMES_PER_SECOND;
    const heard = labelScores(stretch, odds, dictionary).map((score) => score * frames);
    origins.push(Int16Array.from(scores, (score, i) => (score >= changed ? i : top)));
    scores = scores.map((score, i) => Math.max(score, changed) + (heard[i] ?? 0));
  }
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

export function chordsHeard(
  attacks: Attack[],
  duration: number,
  odds: ChordOdds,
  dictionary: ChordDictionary,
): TimedChord[] {
  const stretches = stretchesBetween(attacks, duration);
  const chain = likeliestChain(stretches, odds, dictionary);
  const runs: { start: number; end: number; state: number }[] = [];
  stretches.forEach(({ start, end }, i) => {
    const state = chain[i] ?? 0;
    const last = runs.at(-1);
    if (last?.state === state) last.end = end;
    else runs.push({ start, end, state });
  });
  const chords: TimedChord[] = [];
  for (const { start, end, state } of runs) {
    const chord = chordNamed(dictionary.labels[state] ?? "");
    if (!chord) continue;
    const last = chords.at(-1);
    const touches = last?.end === start;
    if (last && touches && (end - start < MIN_CHORD_SECONDS || isSameChord(last.chord, chord)))
      last.end = end;
    else chords.push({ start, end, chord });
  }
  return chords;
}
