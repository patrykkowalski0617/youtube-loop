const BANDS_HZ = [
  { above: 0, below: 250, windowSeconds: 0.018 },
  { above: 250, below: 1200, windowSeconds: 0.01 },
  { above: 1200, below: 5000, windowSeconds: 0.01 },
  { above: 5000, below: 0, windowSeconds: 0.01 },
];
const SEARCH_SECONDS = 0.035;
const STEPS_PER_SECOND = 2000;
const FLOOR_SHARE = 0.003;
const AUDIBLE_SHARE = 0.1;
const DISTANCE_PENALTY = 0.3;
const SILENCE = 1e-12;

function filtered(samples: Float32Array, ratio: number, high: boolean): Float32Array {
  const mix = 1 - Math.exp(-2 * Math.PI * ratio);
  let first = 0;
  let second = 0;
  return samples.map((value) => {
    first += mix * (value - first);
    const once = high ? value - first : first;
    second += mix * (once - second);
    return high ? once - second : second;
  });
}

interface BandEnergy {
  sums: Float64Array;
  mean: number;
  span: number;
}

const energyBetween = ({ sums }: BandEnergy, from: number, to: number): number => {
  const start = Math.max(0, from);
  const end = Math.min(sums.length - 1, to);
  return end > start ? ((sums[end] ?? 0) - (sums[start] ?? 0)) / (end - start) : 0;
};

function rise(band: BandEnergy, at: number): number {
  const after = energyBetween(band, at, at + band.span);
  const before = energyBetween(band, at - band.span, at);
  const floor = band.mean * FLOOR_SHARE;
  const audible = Math.sqrt(after / (after + band.mean * AUDIBLE_SHARE));
  return Math.max(0, Math.log((after + floor) / (before + floor))) * audible;
}

export function attackRefiner(samples: Float32Array, sampleRate: number): (time: number) => number {
  const bands = BANDS_HZ.map(({ above, below, windowSeconds }): BandEnergy => {
    const lowCut = above ? filtered(samples, above / sampleRate, true) : samples;
    const band = below ? filtered(lowCut, below / sampleRate, false) : lowCut;
    const sums = new Float64Array(band.length + 1);
    band.forEach((value, i) => (sums[i + 1] = (sums[i] ?? 0) + value * value));
    const mean = (sums[band.length] ?? 0) / band.length + SILENCE;
    return { sums, mean, span: Math.round(windowSeconds * sampleRate) };
  });
  const step = Math.max(1, Math.round(sampleRate / STEPS_PER_SECOND));
  const reach = Math.round(SEARCH_SECONDS * sampleRate);
  return (time) => {
    const middle = Math.round(time * sampleRate);
    let best = -1;
    let bestAt = middle;
    for (let at = middle - reach; at <= middle + reach; at += step) {
      const distance = Math.abs(at - middle) / reach;
      const score =
        bands.reduce((sum, band) => sum + rise(band, at), 0) * (1 - DISTANCE_PENALTY * distance);
      if (score > best) [best, bestAt] = [score, at];
    }
    return Math.max(0, bestAt / sampleRate);
  };
}
