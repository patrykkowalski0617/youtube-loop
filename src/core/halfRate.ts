const CUTOFF = 0.47;
const REACH = 35;

const taps = Float32Array.from({ length: 2 * REACH + 1 }, (_, i) => {
  const n = i - REACH;
  const angle = Math.PI * n * CUTOFF;
  const sinc = n === 0 ? 1 : Math.sin(angle) / angle;
  return CUTOFF * sinc * (0.5 + 0.5 * Math.cos((Math.PI * n) / REACH));
});

export function halfRate(samples: Float32Array): Float32Array {
  const out = new Float32Array(Math.ceil(samples.length / 2));
  for (let i = 0; i < out.length; i++) {
    let sum = 0;
    for (let k = 0; k < taps.length; k++) sum += (samples[2 * i + k - REACH] ?? 0) * (taps[k] ?? 0);
    out[i] = sum;
  }
  return out;
}
