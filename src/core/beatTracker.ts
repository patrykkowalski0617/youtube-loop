import { barredGrid } from "./beatGrid";
import { beatFrames } from "./beatPath";
import { TIME_DECIMALS } from "./constants";
import { steadyFrames } from "./steadyTempo";
import { type BeatGrid } from "./types";

const ACTIVATION_FPS = 50;
const MIN_PERIOD = 15;
const MAX_PERIOD = 100;
const BAR_CHOICES = [3, 2] as const;
const COMMON_BAR = 4;
const SHORTER_BAR_MARGIN = 1.15;
const PREFERRED_PERIOD = 30;
const PREFERENCE_OCTAVES = 1.2;
const PEAK_BEFORE = 2;
const PEAK_AFTER = 3;

function dominantPeriod(activation: Float32Array): number {
  const mean = activation.reduce((sum, v) => sum + v, 0) / activation.length;
  let best = PREFERRED_PERIOD;
  let bestScore = 0;
  for (let lag = MIN_PERIOD; lag <= MAX_PERIOD && lag < activation.length; lag++) {
    let sum = 0;
    for (let i = lag; i < activation.length; i++)
      sum += ((activation[i] ?? 0) - mean) * ((activation[i - lag] ?? 0) - mean);
    const octaves = Math.log2(lag / PREFERRED_PERIOD) / PREFERENCE_OCTAVES;
    const score = (sum / (activation.length - lag)) * Math.exp(-0.5 * octaves * octaves);
    if (score > bestScore) [best, bestScore] = [lag, score];
  }
  return best;
}

function peakNear(activation: Float32Array, frame: number): number {
  let best = frame;
  for (let i = frame - PEAK_BEFORE; i <= frame + PEAK_AFTER; i++)
    if ((activation[i] ?? 0) > (activation[best] ?? 0)) best = i;
  return best;
}

interface Bar {
  perBar: number;
  phase: number;
  score: number;
}

const peakValue = (activation: Float32Array, frame: number): number =>
  Math.max(activation[frame - 1] ?? 0, activation[frame] ?? 0, activation[frame + 1] ?? 0);

const average = (values: number[]): number =>
  values.reduce((sum, v) => sum + v, 0) / (values.length || 1);

function barPhase(strengths: number[], perBar: number): Bar {
  const mean = average(strengths);
  let best: Bar = { perBar, phase: 0, score: 0 };
  for (let phase = 0; phase < perBar; phase++) {
    const score = average(strengths.filter((_, i) => i % perBar === phase)) - mean;
    if (score > best.score) best = { perBar, phase, score };
  }
  return best;
}

const barOf = (strengths: number[]): Bar =>
  BAR_CHOICES.map((perBar) => barPhase(strengths, perBar)).reduce(
    (best, bar) => (bar.score > best.score * SHORTER_BAR_MARGIN ? bar : best),
    barPhase(strengths, COMMON_BAR),
  );

export function trackBeats(beat: Float32Array, downbeat: Float32Array): BeatGrid | null {
  if (beat.length < MAX_PERIOD) return null;
  const tracked = beatFrames(beat, dominantPeriod(beat)).map((frame) => peakNear(beat, frame));
  const frames = steadyFrames(beat, tracked) ?? tracked;
  const strengths = frames.map((frame) => peakValue(downbeat, Math.round(frame)));
  const { perBar, phase } = barOf(strengths);
  const beats = frames.map((frame) => Number((frame / ACTIVATION_FPS).toFixed(TIME_DECIMALS)));
  return beats.length < 2 ? null : barredGrid(beats, phase, perBar);
}
