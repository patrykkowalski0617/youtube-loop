import { describe, expect, it } from "vitest";

import { TEST_RATE, tone } from "@/testing/signals";

import { tuningOf } from "./tuning";

describe("tuningOf", () => {
  it.each([-0.3, 0, 0.2])("measures a recording tuned %f semitones off", (offset) => {
    const samples = tone(440 * 2 ** (offset / 12), 1);
    expect(tuningOf(samples, TEST_RATE)).toBeCloseTo(offset, 1);
  });

  it("does not care which note sounds", () => {
    expect(tuningOf(tone(440 * 2 ** (3.2 / 12), 1), TEST_RATE)).toBeCloseTo(0.2, 1);
  });

  it("calls silence in tune", () => {
    expect(tuningOf(new Float32Array(TEST_RATE), TEST_RATE)).toBe(0);
  });
});
