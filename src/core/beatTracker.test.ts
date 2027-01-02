import { describe, expect, it } from "vitest";

import { evenTimes } from "@/testing/songs";

import { beatsPerBar } from "./beatGrid";
import { trackBeats } from "./beatTracker";

const FRAMES = 1500;
const QUIET = 0.02;
const FRAMES_PER_SECOND = 50;

function activations(period: number, perBar: number, first = 0) {
  const beat = new Float32Array(FRAMES).fill(QUIET);
  const downbeat = new Float32Array(FRAMES).fill(QUIET);
  evenTimes(Math.floor(FRAMES / period), period, period / 2).forEach((time, i) => {
    beat[Math.round(time)] = 0.9;
    if (i % perBar === first) downbeat[Math.round(time)] = 0.9;
  });
  return { beat, downbeat };
}

describe("trackBeats", () => {
  it.each([24, 30, 36])("follows a steady beat of %i frames", (period) => {
    const { beat, downbeat } = activations(period, 4);
    const beats = trackBeats(beat, downbeat)?.beats ?? [];
    expect(beats.length).toBeGreaterThan(FRAMES / period - 3);
    beats.slice(1).forEach((time, i) => {
      expect(time - (beats[i] ?? 0)).toBeCloseTo(period / FRAMES_PER_SECOND, 1);
    });
  });

  it.each([3, 4])("hears bars of %i beats and where they start", (perBar) => {
    const { beat, downbeat } = activations(26, perBar, 2);
    const grid = trackBeats(beat, downbeat);
    expect(grid && beatsPerBar(grid)).toBe(perBar);
    expect(grid?.downbeats[0]).toBeCloseTo((13 + 2 * 26) / FRAMES_PER_SECOND, 1);
  });

  it("gives up on a recording that is too short", () => {
    expect(trackBeats(new Float32Array(50), new Float32Array(50))).toBeNull();
  });
});
