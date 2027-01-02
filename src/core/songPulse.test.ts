import { describe, expect, it } from "vitest";

import { PULSE_RATE, PULSE_TOP, songPulse } from "./songPulse";

const RATE = 22050;
const SECONDS = 8;
const DRUM_HZ = 70;
const BEAT_SECONDS = 0.5;
const DRUM_FALL = 25;
const HALFWAY = PULSE_TOP / 2;

const drums = Float32Array.from({ length: RATE * SECONDS }, (_, i) => {
  const time = i / RATE;
  return Math.exp(-(time % BEAT_SECONDS) * DRUM_FALL) * Math.sin(2 * Math.PI * DRUM_HZ * time);
});

const jumps = (pulse: Uint8Array): number[] =>
  [...pulse].flatMap((level, i) =>
    i > 0 && level > HALFWAY && (pulse[i - 1] ?? 0) <= HALFWAY ? [i / PULSE_RATE] : [],
  );

describe("songPulse", () => {
  it("jumps once on every beat of the drum", () => {
    const times = jumps(songPulse(drums, RATE));
    expect(times.length).toBeGreaterThanOrEqual(SECONDS / BEAT_SECONDS - 1);
    expect(times.length).toBeLessThanOrEqual(SECONDS / BEAT_SECONDS);
    for (const time of times) {
      const late = time % BEAT_SECONDS;
      expect(Math.min(late, BEAT_SECONDS - late)).toBeLessThan(0.07);
    }
  });

  it("shows a quiet recording as lively as a loud one", () => {
    const quiet = drums.map((sample) => sample / 20);
    expect(jumps(songPulse(quiet, RATE))).toEqual(jumps(songPulse(drums, RATE)));
  });

  it("stays dark when there is silence", () => {
    expect(Math.max(...songPulse(new Float32Array(RATE), RATE))).toBe(0);
  });
});
