import { barredGrid } from "./beatGrid";
import { TIME_DECIMALS } from "./constants";
import { steadyFrames } from "./steadyTempo";
import { type BeatGrid } from "./types";

export const ACTIVATION_FPS = 50;
const MIN_PERIOD = 15;
const MAX_PERIOD = 100;
const FREE_RANGE = [0.75, 1.35] as const;
const HINTED_RANGE = [0.87, 1.15] as const;
const TEMPO_STIFFNESS = 100;
const ON_BEAT_SHARE = 16;
const PROBABILITY_FLOOR = 1e-4;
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

interface Space {
  periods: number[];
  offsets: number[];
  size: number;
}

function stateSpace(center: number, [low, high]: readonly [number, number]): Space {
  const first = Math.max(2, Math.floor(center * low));
  const last = Math.max(first, Math.ceil(center * high));
  const periods = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  let size = 0;
  const offsets = periods.map((period) => {
    const offset = size;
    size += period;
    return offset;
  });
  return { periods, offsets, size };
}

const transitionCosts = ({ periods }: Space): number[][] =>
  periods.map((to) => periods.map((from) => -TEMPO_STIFFNESS * Math.abs(to / from - 1)));

interface Frame {
  previous: Float64Array;
  current: Float64Array;
  origins: Int16Array;
  time: number;
}

function advance(frame: Frame, space: Space, costs: number[][], activation: number): void {
  const { periods, offsets } = space;
  const { previous, current, origins, time } = frame;
  const p = Math.min(1 - PROBABILITY_FLOOR, Math.max(PROBABILITY_FLOOR, activation));
  const onScore = Math.log(p);
  const offScore = Math.log((1 - p) / (ON_BEAT_SHARE - 1));
  periods.forEach((period, i) => {
    const offset = offsets[i] ?? 0;
    let entry = Number.NEGATIVE_INFINITY;
    for (let j = 0; j < periods.length; j++) {
      const last = (offsets[j] ?? 0) + (periods[j] ?? 0) - 1;
      const score = (previous[last] ?? 0) + (costs[i]?.[j] ?? 0);
      if (score > entry) {
        entry = score;
        origins[time * periods.length + i] = j;
      }
    }
    const onBeat = Math.max(1, Math.round(period / ON_BEAT_SHARE));
    for (let phase = 0; phase < period; phase++) {
      const before = phase === 0 ? entry : (previous[offset + phase - 1] ?? 0);
      current[offset + phase] = before + (phase < onBeat ? onScore : offScore);
    }
  });
}

function tracedBeats(
  scores: Float64Array,
  origins: Int16Array,
  { periods, offsets }: Space,
  count: number,
): number[] {
  let state = 0;
  for (let i = 1; i < scores.length; i++) if ((scores[i] ?? 0) > (scores[state] ?? 0)) state = i;
  let index = offsets.filter((offset) => offset <= state).length - 1;
  let phase = state - (offsets[index] ?? 0);
  const beats: number[] = [];
  for (let t = count - 1; t >= 0; t--) {
    if (phase > 0) {
      phase--;
      continue;
    }
    beats.push(t);
    index = origins[t * periods.length + index] ?? 0;
    phase = (periods[index] ?? 1) - 1;
  }
  return beats.reverse();
}

function beatFrames(activation: Float32Array, space: Space): number[] {
  const costs = transitionCosts(space);
  const origins = new Int16Array(activation.length * space.periods.length);
  let previous = new Float64Array(space.size);
  let current = new Float64Array(space.size);
  activation.forEach((value, time) => {
    advance({ previous, current, origins, time }, space, costs, value);
    [previous, current] = [current, previous];
  });
  return tracedBeats(previous, origins, space, activation.length);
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

export function trackBeats(
  beat: Float32Array,
  downbeat: Float32Array,
  hintedPeriodSeconds: number | null = null,
): BeatGrid | null {
  if (beat.length < MAX_PERIOD) return null;
  const hinted = hintedPeriodSeconds === null ? null : hintedPeriodSeconds * ACTIVATION_FPS;
  const space = stateSpace(hinted ?? dominantPeriod(beat), hinted ? HINTED_RANGE : FREE_RANGE);
  const tracked = beatFrames(beat, space).map((frame) => peakNear(beat, frame));
  const frames = steadyFrames(beat, tracked) ?? tracked;
  const strengths = frames.map((frame) => peakValue(downbeat, Math.round(frame)));
  const { perBar, phase } = barOf(strengths);
  const beats = frames.map((frame) => Number((frame / ACTIVATION_FPS).toFixed(TIME_DECIMALS)));
  return beats.length < 2 ? null : barredGrid(beats, phase, perBar);
}
