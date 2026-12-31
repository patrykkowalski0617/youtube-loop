import { ACTIVATION_FPS } from "./beatTracker";

export const MIN_TAPS = 4;
const QUIET_LEVEL = 0.02;
const TAP_LEVEL = 0.98;
const BURST_GAP_SECONDS = 2.5;

function bursts(taps: number[]): number[][] {
  const groups: number[][] = [];
  for (const tap of [...taps].sort((a, b) => a - b)) {
    const group = groups.at(-1);
    if (group && tap - (group.at(-1) ?? tap) <= BURST_GAP_SECONDS) group.push(tap);
    else groups.push([tap]);
  }
  return groups.filter((group) => group.length >= MIN_TAPS);
}

export function tappedPeriod(taps: number[]): number | null {
  const gaps = bursts(taps)
    .flatMap((group) => group.slice(1).map((tap, i) => tap - (group[i] ?? 0)))
    .sort((a, b) => a - b);
  return gaps[Math.floor(gaps.length / 2)] ?? null;
}

export function anchoredActivation(activation: Float32Array, taps: number[]): Float32Array {
  const anchored = activation.slice();
  const margin = (tappedPeriod(taps) ?? 0) / 2;
  for (const group of bursts(taps)) {
    const from = Math.round(((group[0] ?? 0) - margin) * ACTIVATION_FPS);
    const to = Math.round(((group.at(-1) ?? 0) + margin) * ACTIVATION_FPS);
    anchored.fill(QUIET_LEVEL, Math.max(0, from), Math.max(0, to + 1));
    for (const tap of group) {
      const frame = Math.round(tap * ACTIVATION_FPS);
      if (frame >= 0 && frame < anchored.length) anchored[frame] = TAP_LEVEL;
    }
  }
  return anchored;
}
