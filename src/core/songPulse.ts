export const PULSE_RATE = 30;
export const PULSE_TOP = 255;

const DRUM_HZ = 150;
const FALL = 0.72;
const AROUND = PULSE_RATE;
const RESTING_LEVEL = 0.4;
const SWING = 0.2;
const QUIET_SHARE = 0.12;
const EVEN_SHARE = 0.05;

function runningSums(values: Float64Array): Float64Array {
  const sums = new Float64Array(values.length + 1);
  for (const [i, value] of values.entries()) sums[i + 1] = (sums[i] ?? 0) + value;
  return sums;
}

function falling(loudness: Float64Array): Float64Array {
  let level = 0;
  return loudness.map((value) => (level = Math.max(value, level * FALL)));
}

function pulseOf(loudness: Float64Array): Uint8Array {
  const levels = falling(loudness);
  const sums = runningSums(levels);
  const squares = runningSums(levels.map((level) => level ** 2));
  const usual = (sums.at(-1) ?? 0) / Math.max(1, levels.length);
  return Uint8Array.from(levels, (level, i) => {
    const [from, to] = [Math.max(0, i - AROUND), Math.min(levels.length, i + AROUND)];
    const mean = ((sums[to] ?? 0) - (sums[from] ?? 0)) / (to - from);
    const power = ((squares[to] ?? 0) - (squares[from] ?? 0)) / (to - from);
    const spread = Math.sqrt(Math.max(0, power - mean ** 2)) + usual * EVEN_SHARE;
    if (!spread) return 0;
    const presence = Math.min(1, mean / (usual * QUIET_SHARE));
    const shown = presence * (RESTING_LEVEL + (SWING * (level - mean)) / spread);
    return Math.round(Math.min(1, Math.max(0, shown)) * PULSE_TOP);
  });
}

export function songPulse(samples: Float32Array, rate: number): Uint8Array {
  const size = rate / PULSE_RATE;
  const step = 1 - Math.exp((-2 * Math.PI * DRUM_HZ) / rate);
  const loudness = new Float64Array(Math.floor(samples.length / size));
  let bass = 0;
  for (let frame = 0; frame < loudness.length; frame++) {
    const [from, to] = [Math.round(frame * size), Math.round((frame + 1) * size)];
    let power = 0;
    for (let i = from; i < to; i++) {
      bass += ((samples[i] ?? 0) - bass) * step;
      power += bass ** 2;
    }
    loudness[frame] = Math.sqrt(power / (to - from));
  }
  return pulseOf(loudness);
}
