import { describe, expect, it } from "vitest";

import { placeOfLargest, TEST_RATE, tone } from "@/testing/signals";

import { waveletAt, waveletResponse, waveletSpectrum } from "./wavelet";

const HZ = 440;

describe("wavelet", () => {
  const wavelet = waveletAt(HZ, TEST_RATE);

  it("answers its own pitch far louder than the neighbouring semitones", () => {
    const answerTo = (hz: number): number => {
      const samples = tone(hz, 1);
      return waveletResponse(wavelet, samples, samples.length / 2);
    };
    const own = answerTo(HZ);
    expect(own).toBeGreaterThan(20 * answerTo(HZ * 2 ** (1 / 12)));
    expect(own).toBeGreaterThan(20 * answerTo(HZ * 2 ** (-1 / 12)));
  });

  it("stays within the recording at both ends", () => {
    const samples = tone(HZ, 0.1);
    expect(waveletResponse(wavelet, samples, 0)).toBeGreaterThan(0);
    expect(waveletResponse(wavelet, samples, samples.length - 1)).toBeGreaterThan(0);
  });

  it("has a spectrum that peaks at its own pitch", () => {
    const size = 4096;
    const levels = Array.from({ length: 200 }, (_, bin) => waveletSpectrum(wavelet, bin, size));
    expect(Math.abs(placeOfLargest(levels) - (HZ * size) / TEST_RATE)).toBeLessThanOrEqual(1);
  });
});
