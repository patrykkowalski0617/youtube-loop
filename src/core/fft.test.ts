import { describe, expect, it } from "vitest";

import { fft } from "./fft";

const SIZE = 64;

const wave = (cycles: number): Float64Array =>
  Float64Array.from({ length: SIZE }, (_, i) => Math.cos((2 * Math.PI * cycles * i) / SIZE));

describe("fft", () => {
  it("puts a wave that fits exactly into its own bin and the mirrored one", () => {
    const real = wave(5);
    const imag = new Float64Array(SIZE);
    fft(real, imag);
    const levels = Array.from(real, (re, i) => Math.hypot(re, imag[i] ?? 0));
    levels.forEach((level, bin) => {
      expect(level).toBeCloseTo(bin === 5 || bin === SIZE - 5 ? SIZE / 2 : 0, 8);
    });
  });

  it("keeps the energy of the signal", () => {
    const real = Float64Array.from({ length: SIZE }, (_, i) => ((i * 7919) % 101) / 101 - 0.5);
    const before = real.reduce((sum, v) => sum + v * v, 0);
    const imag = new Float64Array(SIZE);
    fft(real, imag);
    const after = real.reduce((sum, re, i) => sum + re * re + (imag[i] ?? 0) ** 2, 0);
    expect(after / SIZE).toBeCloseTo(before, 8);
  });
});
