import { describe, expect, it } from "vitest";

import { placeOfLargest, tone } from "@/testing/signals";

import { logMel, MEL_BANDS, melFrameCount } from "./logMel";

function loudestBand(hz: number): number {
  const samples = tone(hz, 0.5);
  const middle = Math.floor(melFrameCount(samples.length) / 2) * MEL_BANDS;
  return placeOfLargest(logMel(samples).subarray(middle, middle + MEL_BANDS));
}

describe("logMel", () => {
  it("returns one row of bands for every 20 milliseconds", () => {
    const samples = new Float32Array(22_050);
    expect(melFrameCount(samples.length)).toBe(51);
    expect(logMel(samples)).toHaveLength(51 * MEL_BANDS);
  });

  it("hears nothing in silence", () => {
    expect(logMel(new Float32Array(2000)).every((level) => level === 0)).toBe(true);
  });

  it("puts a higher tone into a higher band, a kilohertz where the Slaney scale has it", () => {
    const [low, middle, high] = [200, 1000, 6000].map(loudestBand);
    expect(low).toBeLessThan(middle ?? 0);
    expect(middle).toBeLessThan(high ?? 0);
    expect((middle ?? 0) / MEL_BANDS).toBeCloseTo(0.29, 1);
  });
});
