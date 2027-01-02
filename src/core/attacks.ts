import { attackRefiner } from "./attackTime";
import { spectrumReader } from "./spectrum";

const ATTACK_FFT_SIZE = 1024;
const HOP = 128;
const BANDS = 40;
const LOWEST_HZ = 40;
const HIGHEST_HZ = 9000;
const LOUDNESS_GAIN = 1000;
const RISE_FRAMES = 4;
const SURROUNDING_FRAMES = 90;
const STRONG_QUANTILE = 0.98;
const SMALLEST_STRONG = 1e-6;
const WEAKEST = 0.12;
const PEAK_REACH = 9;
const FRAME_LAG = 2;
const MIN_GAP_SECONDS = 0.045;

export interface Attack {
  time: number;
  strength: number;
}

function bandEdges(sampleRate: number): number[] {
  return Array.from({ length: BANDS + 1 }, (_, i) => {
    const hz = LOWEST_HZ * (HIGHEST_HZ / LOWEST_HZ) ** (i / BANDS);
    return Math.max(1 + i, Math.round((hz * ATTACK_FFT_SIZE) / sampleRate));
  });
}

function loudness(magnitude: Float32Array, edges: number[]): Float32Array {
  return Float32Array.from({ length: BANDS }, (_, band) => {
    const first = edges[band] ?? 0;
    const end = Math.max(first + 1, edges[band + 1] ?? 0);
    let sum = 0;
    for (let bin = first; bin < end; bin++) sum += magnitude[bin] ?? 0;
    return Math.log1p(LOUDNESS_GAIN * sum);
  });
}

function rises(samples: Float32Array, sampleRate: number): Float32Array {
  const read = spectrumReader(ATTACK_FFT_SIZE);
  const edges = bandEdges(sampleRate);
  const recent: Float32Array[] = [];
  return Float32Array.from({ length: Math.floor(samples.length / HOP) }, (_, frame) => {
    const now = loudness(read(samples, frame * HOP), edges);
    recent.push(now);
    if (recent.length <= RISE_FRAMES) return 0;
    const before = recent.shift();
    return now.reduce((sum, v, band) => sum + Math.max(0, v - (before?.[band] ?? 0)), 0) / BANDS;
  });
}

function aboveSurroundings(values: Float32Array): Float32Array {
  const sums = new Float64Array(values.length + 1);
  values.forEach((value, i) => (sums[i + 1] = (sums[i] ?? 0) + value));
  return values.map((value, i) => {
    const from = Math.max(0, i - SURROUNDING_FRAMES);
    const to = Math.min(values.length, i + SURROUNDING_FRAMES);
    return Math.max(0, value - ((sums[to] ?? 0) - (sums[from] ?? 0)) / (to - from));
  });
}

function isPeak(values: Float32Array, at: number): boolean {
  const value = values[at] ?? 0;
  for (let reach = 1; reach <= PEAK_REACH; reach++)
    if ((values[at - reach] ?? 0) >= value || (values[at + reach] ?? 0) > value) return false;
  return true;
}

export function attacksOf(samples: Float32Array, sampleRate: number): Attack[] {
  const strengths = aboveSurroundings(rises(samples, sampleRate));
  const strongest = strengths.slice().sort()[Math.floor(strengths.length * STRONG_QUANTILE)];
  const strong = Math.max(SMALLEST_STRONG, strongest ?? 0);
  const refined = attackRefiner(samples, sampleRate);
  const attacks: Attack[] = [];
  strengths.forEach((value, frame) => {
    const strength = Math.min(1, value / strong);
    if (strength < WEAKEST || !isPeak(strengths, frame)) return;
    const time = refined(((frame - FRAME_LAG) * HOP) / sampleRate);
    if (time - (attacks.at(-1)?.time ?? 0) > MIN_GAP_SECONDS) attacks.push({ time, strength });
  });
  return attacks;
}
