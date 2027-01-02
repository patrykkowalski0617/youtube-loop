import { MEL_SAMPLE_RATE } from "../core";

const BURST_SECONDS = 0.08;
const BURST_DECAY_SECONDS = 0.02;
const NOISE_SEED = 12_345;
const NOISE_FACTOR = 1_103_515_245;
const NOISE_STEP = 12_345;
const NOISE_RANGE = 2 ** 31;

export const TEST_RATE = MEL_SAMPLE_RATE;

export const samplesIn = (seconds: number): number => Math.round(seconds * TEST_RATE);

export const tone = (hz: number, seconds: number, rate = TEST_RATE): Float32Array =>
  Float32Array.from({ length: Math.round(seconds * rate) }, (_, i) =>
    Math.sin((2 * Math.PI * hz * i) / rate),
  );

export function noiseSource(): () => number {
  let state = NOISE_SEED;
  return () => {
    state = (Number(BigInt(state) * BigInt(NOISE_FACTOR)) + NOISE_STEP) % NOISE_RANGE;
    return (2 * state) / NOISE_RANGE - 1;
  };
}

export function bursts(times: number[], seconds: number): Float32Array {
  const samples = new Float32Array(samplesIn(seconds));
  const noise = noiseSource();
  for (const time of times) {
    const start = samplesIn(time);
    for (let i = 0; i < samplesIn(BURST_SECONDS) && start + i < samples.length; i++)
      samples[start + i] = noise() * Math.exp(-i / samplesIn(BURST_DECAY_SECONDS));
  }
  return samples;
}

export const placeOfLargest = (values: ArrayLike<number>): number =>
  Array.from(values).reduce((best, value, i, all) => (value > (all[best] ?? 0) ? i : best), 0);

export const energyOf = (values: Float32Array): number =>
  Math.sqrt(values.reduce((sum, value) => sum + value * value, 0) / values.length);
