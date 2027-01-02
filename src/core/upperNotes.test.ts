import { describe, expect, it } from "vitest";

import { PITCH_BINS, PITCH_HOP, PITCH_SAMPLE_RATE } from "./constantQ";
import { noteStrengths, upperNotes } from "./upperNotes";

const FRAMES = 4;
const BINS_PER_OCTAVE = 36;
const BINS_PER_NOTE = 3;
const [BASS, MIDDLE] = [0, 2];
const [C, E, G] = [0, 4, 7];
const SECONDS_PER_FRAME = PITCH_HOP / PITCH_SAMPLE_RATE;

function pitchesWith(sounds: [frame: number, octave: number, note: number, strength: number][]) {
  const pitches = new Float32Array(FRAMES * PITCH_BINS);
  for (const [frame, octave, note, strength] of sounds)
    pitches[frame * PITCH_BINS + octave * BINS_PER_OCTAVE + note * BINS_PER_NOTE] = strength;
  return pitches;
}

const during = (first: number, end: number) => ({
  start: first * SECONDS_PER_FRAME,
  end: end * SECONDS_PER_FRAME,
});

describe("noteStrengths", () => {
  const notes = upperNotes(
    pitchesWith([
      [0, MIDDLE, C, 2],
      [1, MIDDLE, E, 1],
      [1, BASS, G, 9],
      [3, MIDDLE, G, 4],
    ]),
  );

  it("measures each note against the strongest one and leaves the bass out", () => {
    const strengths = noteStrengths(notes, during(0, 2));
    expect(strengths).toHaveLength(12);
    expect([strengths[C], strengths[E], strengths[G]]).toEqual([100, 50, 0]);
  });

  it("hears only the time of the chord", () => {
    expect(noteStrengths(notes, during(2, 4))[G]).toBe(100);
    expect(noteStrengths(notes, during(2, 3)).every((strength) => strength === 0)).toBe(true);
  });
});
