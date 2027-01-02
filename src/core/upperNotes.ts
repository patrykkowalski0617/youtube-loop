import { PITCH_BINS, PITCH_HOP, PITCH_SAMPLE_RATE } from "./constantQ";

const PITCH_COUNT = 12;
const BINS_PER_NOTE = 3;
const BINS_PER_OCTAVE = PITCH_COUNT * BINS_PER_NOTE;
const FIRST_OCTAVE = 2;
const LAST_OCTAVE = 4;
const STRONGEST = 100;
const FRAMES_PER_SECOND = PITCH_SAMPLE_RATE / PITCH_HOP;

export const NOTE_WIDTH = PITCH_COUNT;

export function upperNotes(pitches: Float32Array): Float32Array {
  const notes = new Float32Array((pitches.length / PITCH_BINS) * PITCH_COUNT);
  pitches.forEach((strength, i) => {
    const bin = i % PITCH_BINS;
    const octave = Math.floor(bin / BINS_PER_OCTAVE);
    if (octave < FIRST_OCTAVE || octave > LAST_OCTAVE) return;
    const note = Math.floor((bin % BINS_PER_OCTAVE) / BINS_PER_NOTE);
    const place = Math.floor(i / PITCH_BINS) * PITCH_COUNT + note;
    notes[place] = (notes[place] ?? 0) + Math.abs(strength);
  });
  return notes;
}

export function noteStrengths(
  notes: Float32Array,
  { start, end }: { start: number; end: number },
): number[] {
  const first = Math.round(start * FRAMES_PER_SECOND) * PITCH_COUNT;
  const last = Math.max(first + PITCH_COUNT, Math.round(end * FRAMES_PER_SECOND) * PITCH_COUNT);
  const sums = new Array<number>(PITCH_COUNT).fill(0);
  notes.subarray(first, last).forEach((strength, i) => {
    sums[i % PITCH_COUNT] = (sums[i % PITCH_COUNT] ?? 0) + strength;
  });
  const top = Math.max(...sums) || 1;
  return sums.map((sum) => Math.round((sum / top) * STRONGEST));
}
