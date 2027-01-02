import { PULSE_RATE, PULSE_TOP } from "../core";

import { runtime } from "./runtime";

const MS_IN_SECOND = 1000;

let heard: { pulse: Uint8Array; from: number; since: number } | null = null;

export function showPulse(pulse: Uint8Array | null): void {
  heard = pulse && { pulse, from: runtime.video?.currentTime ?? 0, since: performance.now() };
}

export function pulseLevel(): number | null {
  if (!heard) return null;
  const { video } = runtime;
  const time =
    video && !video.paused
      ? video.currentTime
      : heard.from + (performance.now() - heard.since) / MS_IN_SECOND;
  const { pulse } = heard;
  return (pulse[Math.floor(time * PULSE_RATE) % pulse.length] ?? 0) / PULSE_TOP;
}
