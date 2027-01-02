import {
  barredGrid,
  type BeatGrid,
  CHORD_CLASSES,
  type ChordDictionary,
  type ChordFamily,
  type ChordOdds,
  PITCH_HOP,
  PITCH_SAMPLE_RATE,
  type TimedChord,
} from "../core";

const SURE = Math.log(0.9);
const UNLIKELY = Math.log(0.02);
const FRAMES_PER_SECOND = PITCH_SAMPLE_RATE / PITCH_HOP;
const SURE_LEAD = 6;

const LABELS = ["C:maj", "A:min", "F:maj", "G:maj", "N"];

export const SONG_DICTIONARY: ChordDictionary = {
  labels: LABELS,
  heads: LABELS.map((_, i) => [i]),
};

export function oddsOf(song: { label: string; seconds: number }[]): ChordOdds {
  const seconds = song.reduce((sum, part) => sum + part.seconds, 0);
  const frames = Math.ceil(seconds * FRAMES_PER_SECOND);
  const width = LABELS.length;
  const logs = new Float32Array(frames * width).fill(UNLIKELY);
  let end = 0;
  let frame = 0;
  for (const { label, seconds: length } of song) {
    end += length;
    for (; frame < Math.min(frames, Math.round(end * FRAMES_PER_SECOND)); frame++)
      logs[frame * width + LABELS.indexOf(label)] = SURE;
  }
  return { frames, heads: [{ width, logs }] };
}

export const evenTimes = (count: number, gap: number, first = 0): number[] =>
  Array.from({ length: count }, (_, i) => first + i * gap);

export const evenGrid = (beats: number, beatSeconds: number, perBar = 4): BeatGrid =>
  barredGrid(evenTimes(beats, beatSeconds), 0, perBar);

export function classRow(state: number, lead = SURE_LEAD): Float64Array {
  const row = new Float64Array(CHORD_CLASSES).fill(-lead);
  row[state] = 0;
  return row;
}

export const classRows = (states: number[], lead?: number): Float64Array[] =>
  states.map((state) => classRow(state, lead));

export const timedChord = (
  start: number,
  end: number,
  root: number,
  family: ChordFamily = "major",
): TimedChord => ({ start, end, chord: { root, family, seventh: "none" } });
