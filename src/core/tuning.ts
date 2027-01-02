import { PITCH_COUNT } from "./pitch";
import { spectrumReader } from "./spectrum";

const FFT_SIZE = 4096;
const HOP = 2048;
const LOWEST_HZ = 125;
const HIGHEST_HZ = 1700;
const QUIET = 1e-5;
const CONCERT_A_HZ = 440;
const NEIGHBOR_SHARE = 0.12;
const PEAK_OVER_NEIGHBORS = 1.6;

type Peak = [number, number, number];

function meanAround(magnitude: Float32Array, bin: number): number {
  const reach = Math.max(6, Math.round(bin * NEIGHBOR_SHARE));
  const near = magnitude.subarray(Math.max(1, bin - reach), bin + reach + 1);
  return near.reduce((sum, value) => sum + value, 0) / near.length;
}

function peakBin(magnitude: Float32Array, bin: number): number | null {
  const value = magnitude[bin] ?? 0;
  const before = magnitude[bin - 1] ?? 0;
  const after = magnitude[bin + 1] ?? 0;
  if (value < QUIET || value <= before || value < after) return null;
  if (value < PEAK_OVER_NEIGHBORS * meanAround(magnitude, bin)) return null;
  const [a, b, c] = [before, value, after].map((level) => Math.log(level + QUIET)) as Peak;
  return bin + (0.5 * (a - c)) / (a - 2 * b + c);
}

export function tuningOf(samples: Float32Array, sampleRate: number): number {
  const read = spectrumReader(FFT_SIZE);
  const binHz = sampleRate / FFT_SIZE;
  let real = 0;
  let imag = 0;
  for (let center = 0; center < samples.length; center += HOP) {
    const magnitude = read(samples, center);
    for (let bin = Math.floor(LOWEST_HZ / binHz); bin <= HIGHEST_HZ / binHz; bin++) {
      const exact = peakBin(magnitude, bin);
      if (exact === null) continue;
      const angle = 2 * Math.PI * PITCH_COUNT * Math.log2((exact * binHz) / CONCERT_A_HZ);
      const weight = Math.sqrt(magnitude[bin] ?? 0);
      real += weight * Math.cos(angle);
      imag += weight * Math.sin(angle);
    }
  }
  return Math.atan2(imag, real) / (2 * Math.PI);
}
