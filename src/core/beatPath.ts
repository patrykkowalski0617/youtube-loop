import { indexOfLargest } from "./likeliestPath";

const PERIOD_RANGE = [0.75, 1.35] as const;
const TEMPO_STIFFNESS = 100;
const ON_BEAT_SHARE = 16;
const PROBABILITY_FLOOR = 1e-4;

interface Space {
  periods: number[];
  offsets: number[];
  size: number;
}

function spaceAround(center: number): Space {
  const [low, high] = PERIOD_RANGE;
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
  const state = indexOfLargest(scores);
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

export function beatFrames(activation: Float32Array, likelyPeriod: number): number[] {
  const space = spaceAround(likelyPeriod);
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
