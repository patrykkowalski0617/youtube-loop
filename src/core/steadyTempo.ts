const PERIOD_SPREAD = 0.04;
const PHASE_DRIFT_FRAMES = 0.25;
const STEADY_SHARE = 0.95;
const PEAK_REACH = 2;
const START_REACH_FRAMES = 0.5;

interface Peak {
  frame: number;
  weight: number;
}

function peaksOf(activation: Float32Array): Peak[] {
  const mean = activation.reduce((sum, v) => sum + v, 0) / activation.length;
  const peaks: Peak[] = [];
  activation.forEach((value, frame) => {
    const before = activation[frame - 1] ?? 0;
    const after = activation[frame + 1] ?? 0;
    if (value > mean && value >= before && value > after)
      peaks.push({ frame, weight: value - mean });
  });
  return peaks;
}

interface Pulse {
  period: number;
  offset: number;
  strength: number;
}

function pulseAt(peaks: Peak[], period: number): Pulse {
  let real = 0;
  let imag = 0;
  for (const { frame, weight } of peaks) {
    const angle = (2 * Math.PI * frame) / period;
    real += weight * Math.cos(angle);
    imag += weight * Math.sin(angle);
  }
  const turn = Math.atan2(imag, real) / (2 * Math.PI);
  return { period, offset: ((turn + 1) % 1) * period, strength: Math.hypot(real, imag) };
}

function strongestPulse(activation: Float32Array, near: number): Pulse {
  const peaks = peaksOf(activation);
  const step = (PHASE_DRIFT_FRAMES * near) / activation.length;
  let best = pulseAt(peaks, near);
  for (let p = near * (1 - PERIOD_SPREAD); p <= near * (1 + PERIOD_SPREAD); p += step) {
    const pulse = pulseAt(peaks, p);
    if (pulse.strength > best.strength) best = pulse;
  }
  return best;
}

function support(activation: Float32Array, frames: number[]): number {
  let sum = 0;
  for (const frame of frames) {
    let best = 0;
    for (let i = -PEAK_REACH; i <= PEAK_REACH; i++)
      best = Math.max(best, activation[Math.round(frame) + i] ?? 0);
    sum += best;
  }
  return sum / (frames.length || 1);
}

export function steadyFrames(activation: Float32Array, tracked: number[]): number[] | null {
  const gaps = tracked
    .slice(1)
    .map((frame, i) => frame - (tracked[i] ?? 0))
    .sort((a, b) => a - b);
  const median = gaps[Math.floor(gaps.length / 2)];
  if (!median) return null;
  const { period, offset } = strongestPulse(activation, median);
  const first = period - offset <= START_REACH_FRAMES ? offset - period : offset;
  const count = Math.floor((activation.length - 1 - first) / period) + 1;
  const steady = Array.from({ length: Math.max(0, count) }, (_, i) =>
    Math.max(0, first + i * period),
  );
  return support(activation, steady) >= STEADY_SHARE * support(activation, tracked) ? steady : null;
}
