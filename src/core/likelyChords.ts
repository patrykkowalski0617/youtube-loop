import { type BeatEvidence } from "./beatEvidence";
import { SILENT_CLASS } from "./chordClasses";
import { type BeatGrid } from "./types";

const HALVES = 2;
const OFFERED = 6;
const IN_SONG_GAIN = 1.5;

type HeardBeat = Pick<BeatEvidence, "classes">;

function halfBars({ beats, downbeats }: BeatGrid): number[][] {
  return downbeats.flatMap((from, bar) => {
    const to = downbeats[bar + 1] ?? Number.POSITIVE_INFINITY;
    const inside = beats.flatMap((beat, i) => (beat >= from && beat < to ? [i] : []));
    const middle = Math.ceil(inside.length / HALVES);
    return [inside.slice(0, middle), inside.slice(middle)];
  });
}

export function likelyChords(
  grid: BeatGrid,
  evidence: HeardBeat[],
  songClasses: Set<number>,
): number[][] {
  const scoreIn = (half: number[], state: number): number =>
    half.reduce((sum, beat) => sum + (evidence[beat]?.classes[state] ?? 0), 0) /
      Math.max(1, half.length) +
    (songClasses.has(state) ? IN_SONG_GAIN : 0);
  return halfBars(grid).map((half) =>
    Array.from({ length: SILENT_CLASS }, (_, state) => ({ state, score: scoreIn(half, state) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, OFFERED)
      .map(({ state }) => state),
  );
}

export function likelyInBar(likely: number[][], bar: number, halves: number[]): number[] {
  const lists = halves.map((half) => likely[bar * HALVES + half] ?? []);
  const places = Array.from({ length: OFFERED }, (_, place) => place);
  return [
    ...new Set(places.flatMap((place) => lists.flatMap((list) => list.slice(place, place + 1)))),
  ];
}
