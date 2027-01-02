import { describe, expect, it } from "vitest";

import { energyOf, TEST_RATE, tone } from "@/testing/signals";

import { halfRate } from "./halfRate";

describe("halfRate", () => {
  it("halves the number of samples, rounding up", () => {
    expect(halfRate(new Float32Array(101))).toHaveLength(51);
  });

  it("keeps a low tone", () => {
    const halved = halfRate(tone(1000, 0.2));
    const expected = tone(1000, 0.2, TEST_RATE / 2);
    for (let i = 100; i < 1000; i++) expect(halved[i]).toBeCloseTo(expected[i] ?? 0, 2);
  });

  it("removes a tone the lower rate cannot hold, instead of folding it down", () => {
    expect(energyOf(halfRate(tone(8000, 0.2)).subarray(100, 2000))).toBeLessThan(0.01);
  });
});
