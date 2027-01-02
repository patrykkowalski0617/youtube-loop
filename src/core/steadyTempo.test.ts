import { describe, expect, it } from "vitest";

import { evenTimes } from "@/testing/songs";

import { steadyFrames } from "./steadyTempo";

const FRAMES = 1000;

const pulses = (frames: number[]): Float32Array => {
  const activation = new Float32Array(FRAMES);
  for (const frame of frames) activation[frame] = 1;
  return activation;
};

describe("steadyFrames", () => {
  it("evens out beats that were tracked a frame off", () => {
    const even = evenTimes(39, 25, 10);
    const tracked = even.map((frame, i) => frame + (i % 3) - 1);
    const steady = steadyFrames(pulses(even), tracked) ?? [];
    expect(steady).toHaveLength(even.length + 1);
    steady.slice(0, even.length).forEach((frame, i) => {
      expect(Math.abs(frame - (even[i] ?? 0))).toBeLessThan(0.5);
    });
  });

  it.each([23.37, 33.48, 46.96])("keeps a beat on the very first frame, %f frames apart", (gap) => {
    const even = evenTimes(Math.floor(FRAMES / gap), gap).map(Math.round);
    const steady = steadyFrames(pulses(even), even) ?? [];
    expect(steady[0]).toBeGreaterThanOrEqual(0);
    expect(steady[0]).toBeLessThan(1);
    expect(steady[1]).toBeCloseTo(gap, 0);
  });

  it("leaves a song that changes its tempo alone", () => {
    const changing = [...evenTimes(20, 25), ...evenTimes(15, 31, 500)];
    expect(steadyFrames(pulses(changing), changing)).toBeNull();
  });

  it("has nothing to say about a single beat", () => {
    expect(steadyFrames(pulses([10]), [10])).toBeNull();
  });
});
