import { barSounds, soundChanges } from "./barSound";
import { CHORD_START_TOLERANCE_BARS } from "./constants";
import { indexOfLargest } from "./likeliestPath";
import { namedBars, rowStarts } from "./rowLayout";
import { type TimedChord } from "./songKey";
import { type HeardMark } from "./types";

const PHRASE_BARS = 8;
const REACHES_BARS = [2, 4];
const ENDING_BARS = 2;

function votesByPlace(votes: number[]): number[] {
  const places = new Array<number>(PHRASE_BARS).fill(0);
  votes.forEach((vote, bar) => {
    places[bar % PHRASE_BARS] = (places[bar % PHRASE_BARS] ?? 0) + vote;
  });
  const total = places.reduce((sum, vote) => sum + vote, 0) || 1;
  return places.map((vote) => vote / total);
}

function changeShares(bars: number[], chords: TimedChord[]): number[] {
  const near = ((bars[1] ?? 0) - (bars[0] ?? 0)) * CHORD_START_TOLERANCE_BARS;
  const changed = bars.map((time, bar) => {
    const end = (bars[bar + 1] ?? Number.POSITIVE_INFINITY) - near;
    return chords.some(({ start }) => start >= time - near && start < end);
  });
  return Array.from({ length: PHRASE_BARS }, (_, place) => {
    const here = changed.filter((_changed, bar) => bar % PHRASE_BARS === place);
    return here.filter(Boolean).length / Math.max(1, here.length);
  });
}

function phraseStartTime(changes: number[][], bars: number[], chords: TimedChord[]): number {
  const votes = changes.map(votesByPlace);
  const scores = changeShares(bars, chords).map(
    (share, place) => share * votes.reduce((sum, places) => sum + (places[place] ?? 0), 0),
  );
  return bars[indexOfLargest(scores)] ?? 0;
}

export function heardRows(
  samples: Float32Array,
  rate: number,
  bars: number[],
  chords: TimedChord[],
): Pick<HeardMark, "phrase" | "rows"> {
  const sounds = barSounds(samples, rate, bars).slice(0, -ENDING_BARS);
  const changes = REACHES_BARS.map((reach) => soundChanges(sounds, reach));
  const mean = sounds.map(
    (_, bar) => changes.reduce((sum, change) => sum + (change[bar] ?? 0), 0) / changes.length,
  );
  const starts = rowStarts(namedBars(bars, chords), mean);
  return {
    phrase: phraseStartTime(changes, bars, chords),
    rows: starts.map((start) => bars[start] ?? 0),
  };
}
