import { describe, expect, it } from "vitest";

import { placeOfLargest, TEST_RATE, tone } from "@/testing/signals";

import { spectrumReader } from "./spectrum";

const SIZE = 1024;
const BIN = 40;

describe("spectrumReader", () => {
  const samples = tone((BIN * TEST_RATE) / SIZE, 0.5);
  const read = spectrumReader(SIZE);

  it("reads the amplitude of a tone in its own bin", () => {
    const magnitude = read(samples, samples.length / 2);
    expect(placeOfLargest(magnitude)).toBe(BIN);
    expect(magnitude[BIN]).toBeCloseTo(1, 2);
  });

  it("hears silence beyond the end of the recording", () => {
    expect(Math.max(...read(samples, samples.length + SIZE))).toBe(0);
  });
});
