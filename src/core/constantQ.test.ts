import { describe, expect, it } from "vitest";

import { placeOfLargest, tone } from "@/testing/signals";

import { constantQ, PITCH_BINS, pitchFrameCount } from "./constantQ";

const BINS_PER_NOTE = 3;
const C1_HZ = 440 * 2 ** (-45 / 12);

const hzOf = (note: number): number => C1_HZ * 2 ** (note / 12);

function loudestBin(samples: Float32Array, tuning = 0): number {
  const pitches = constantQ(samples, tuning);
  const middle = Math.floor(pitchFrameCount(samples.length) / 2) * PITCH_BINS;
  return placeOfLargest(pitches.subarray(middle, middle + PITCH_BINS));
}

describe("constantQ", () => {
  it.each([12, 45, 60, 81])("finds the note %i semitones above C1", (note) => {
    expect(loudestBin(tone(hzOf(note), 0.8))).toBe(note * BINS_PER_NOTE);
  });

  it("follows the tuning of the recording", () => {
    const sharp = tone(hzOf(45 + 1 / BINS_PER_NOTE), 0.8);
    expect(loudestBin(sharp)).toBe(45 * BINS_PER_NOTE + 1);
    expect(loudestBin(sharp, 1 / BINS_PER_NOTE)).toBe(45 * BINS_PER_NOTE);
  });

  it("returns one row of bins for every frame", () => {
    const samples = new Float32Array(5000);
    expect(constantQ(samples, 0)).toHaveLength(pitchFrameCount(5000) * PITCH_BINS);
  });
});
