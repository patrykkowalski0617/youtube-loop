const BAND_EDGES_HZ = [60, 120, 240, 480, 960, 1900, 3800, 7600];
const SMALLEST_POWER = 1e-7;
const QUIETEST_BELOW_MEDIAN = 1.5;
const LOUDEST_SHARE = 0.9;

const quantile = (values: number[], share: number): number =>
  [...values].sort((a, b) => a - b)[Math.floor((values.length - 1) * share)] ?? 0;

function bandPowers(samples: Float32Array, rate: number, edges: number[]): Float64Array[] {
  const rates = BAND_EDGES_HZ.map((hertz) => 1 - Math.exp((-2 * Math.PI * hertz) / rate));
  const lows = new Float64Array(rates.length);
  return edges.slice(0, -1).map((from, bar) => {
    const to = edges[bar + 1] ?? from;
    const powers = new Float64Array(rates.length);
    for (let i = from; i < to; i++) {
      let below = 0;
      for (let band = 0; band < rates.length; band++) {
        const low = lows[band] ?? 0;
        const next = low + (rates[band] ?? 0) * ((samples[i] ?? 0) - low);
        lows[band] = next;
        powers[band] = (powers[band] ?? 0) + (next - below) ** 2;
        below = next;
      }
    }
    return powers.map((power) => Math.log10(power / Math.max(1, to - from) + SMALLEST_POWER));
  });
}

export function barSounds(samples: Float32Array, rate: number, bars: number[]): Float64Array[] {
  const edges = bars.map((time) => Math.round(time * rate)).filter((at) => at <= samples.length);
  const sounds = bandPowers(samples, rate, edges);
  const floors = BAND_EDGES_HZ.map((_, band) => {
    const levels = sounds.map((sound) => sound[band] ?? 0);
    return quantile(levels, 0.5) - QUIETEST_BELOW_MEDIAN;
  });
  return sounds.map((sound) => sound.map((level, band) => Math.max(level, floors[band] ?? level)));
}

function meanSound(sounds: Float64Array[]): Float64Array {
  const sum = new Float64Array(BAND_EDGES_HZ.length);
  for (const sound of sounds) {
    sound.forEach((level, band) => (sum[band] = (sum[band] ?? 0) + level));
  }
  return sum.map((level) => level / sounds.length);
}

export function soundChanges(sounds: Float64Array[], reach: number): number[] {
  const changes = sounds.map((_, bar) => {
    if (bar < reach || bar + reach > sounds.length) return 0;
    const before = meanSound(sounds.slice(bar - reach, bar));
    const after = meanSound(sounds.slice(bar, bar + reach));
    return Math.hypot(...after.map((level, band) => level - (before[band] ?? 0)));
  });
  const limit = quantile(changes, LOUDEST_SHARE);
  return changes.map((change, bar) => {
    const isPeak = change >= (changes[bar - 1] ?? 0) && change >= (changes[bar + 1] ?? 0);
    return isPeak ? Math.min(change, limit) : 0;
  });
}
