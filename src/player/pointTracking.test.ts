import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { defaultGlobalSettings } from "../core";
import { type FakeVideo, playFakeVideo } from "../testing/fakeVideo";

import { chordTime, followPoints, forgetReachedPoint } from "./pointTracking";
import { runtime } from "./runtime";
import { playerState, setPlayerState, updateSettings } from "./store";

const LEAD_SECONDS = 0.08;
const POINTS = [
  { id: "a", time: 0, state: null },
  { id: "b", time: 10, state: null },
  { id: "c", time: 20, state: null },
];

let video: FakeVideo;
const latency = (chordLatency: number): void => {
  setPlayerState({ global: { ...defaultGlobalSettings(), chordLatency } });
};

beforeEach(() => {
  vi.useFakeTimers();
  video = playFakeVideo({ paused: false });
  latency(0);
  updateSettings({ points: POINTS, start: null, end: null, enabled: false });
  forgetReachedPoint();
});

afterEach(() => {
  runtime.video = null;
  runtime.soughtTime = null;
  runtime.listening = false;
  updateSettings({ points: [], start: null, end: null, enabled: false });
  vi.useRealTimers();
});

describe("chordTime", () => {
  it("runs a little ahead while playing, more at a higher speed, not when paused", () => {
    expect(chordTime(5)).toBeCloseTo(5 + LEAD_SECONDS);
    video.playbackRate = 2;
    expect(chordTime(5)).toBeCloseTo(5 + 2 * LEAD_SECONDS);
    video.paused = true;
    expect(chordTime(5)).toBe(5);
  });

  it("holds back for late sound, but not before the place that was sought", () => {
    latency(500);
    expect(chordTime(5)).toBeCloseTo(5 + LEAD_SECONDS - 0.5);
    runtime.soughtTime = 4.9;
    expect(chordTime(5)).toBe(4.9);
  });

  it("never shows what lies past the end of the loop", () => {
    updateSettings({ start: 0, end: 10, enabled: true });
    expect(chordTime(9.97)).toBeLessThan(10);
  });
});

describe("followPoints", () => {
  it("shows the point in force", () => {
    followPoints(12);
    expect(playerState().activePointId).toBe("b");
  });

  it("shows the next point on time, without waiting for news from the player", () => {
    followPoints(9);
    expect(playerState().activePointId).toBe("a");
    video.currentTime = 9.95;
    vi.advanceTimersByTime(950);
    expect(playerState().activePointId).toBe("b");
  });

  it("waits half as long at twice the speed", () => {
    video.playbackRate = 2;
    followPoints(8);
    video.currentTime = 9.95;
    vi.advanceTimersByTime(950);
    expect(playerState().activePointId).toBe("b");
  });

  it("stays still while the song is being listened to", () => {
    followPoints(0);
    runtime.listening = true;
    followPoints(12);
    expect(playerState().activePointId).toBe("a");
  });
});
