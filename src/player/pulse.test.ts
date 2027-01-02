import { afterEach, describe, expect, it, vi } from "vitest";

import { PULSE_RATE, PULSE_TOP } from "../core";

import { pulseLevel, showPulse } from "./pulse";
import { runtime } from "./runtime";

const SECONDS = 4;
const LOUD_SECOND = 2;

const pulse = Uint8Array.from({ length: SECONDS * PULSE_RATE }, (_, i) =>
  Math.floor(i / PULSE_RATE) === LOUD_SECOND ? PULSE_TOP : 0,
);

const film = (paused: boolean, currentTime: number): HTMLVideoElement =>
  ({ paused, currentTime }) as HTMLVideoElement;

describe("pulseLevel", () => {
  afterEach(() => {
    showPulse(null);
    runtime.video = null;
    vi.useRealTimers();
  });

  it("has nothing to show before the recording is heard", () => {
    expect(pulseLevel()).toBeNull();
  });

  it("keeps in step with a film that is playing", () => {
    runtime.video = film(false, 0);
    showPulse(pulse);
    expect(pulseLevel()).toBe(0);
    runtime.video = film(false, LOUD_SECOND + 0.5);
    expect(pulseLevel()).toBe(1);
  });

  it("goes on by itself, round and round, when the film is paused", () => {
    vi.useFakeTimers();
    runtime.video = film(true, 1.5);
    showPulse(pulse);
    expect(pulseLevel()).toBe(0);
    vi.advanceTimersByTime(1000);
    expect(pulseLevel()).toBe(1);
    vi.advanceTimersByTime(SECONDS * 1000);
    expect(pulseLevel()).toBe(1);
  });
});
