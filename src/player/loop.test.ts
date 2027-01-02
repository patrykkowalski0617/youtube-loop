import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  defaultGlobalSettings,
  defaultVideoSettings,
  emptyStats,
  LOOP_END_TOLERANCE_SECONDS,
  MS_PER_SECOND,
  SCRUB_BEFORE_START_TOLERANCE_SECONDS,
} from "../core";
import { playFakeVideo } from "../testing/fakeVideo";

import { onTimeUpdate } from "./loop";
import { resetPractice } from "./practice";
import { armReps } from "./reps";
import { NEUTRAL_SPEED, runtime } from "./runtime";
import { resetSpeed } from "./speed";
import { playerState, setPlayerState, updateGlobal, updateSettings } from "./store";

const LOOP_START = 12;
const LOOP_END = 20;
const PLAYHEAD = 30;
const MID_LOOP = 15;
const LOOPER_SPEED = 0.5;
const RAMP_START = 0.5;
const RAMP_STEP = 0.05;
const RAMP_TARGET = 0.6;
const SLOWER_RATE = 0.7;
const FASTER_RATE = 0.9;
const TAIL_SECONDS = 2;
const SPEED_DIGITS = 5;

function resetLoop(): void {
  setPlayerState({
    settings: {
      ...defaultVideoSettings(),
      enabled: true,
      start: LOOP_START,
      end: LOOP_END,
    },
  });
  setPlayerState({
    global: { ...defaultGlobalSettings(), tail: 0 },
    stats: emptyStats(),
    statsUndo: null,
    videoId: null,
  });
  runtime.inTail = false;
  runtime.tailTimer = null;
  runtime.desiredPlayState = null;
  runtime.appliedSpeed = null;
  runtime.externalSpeed = NEUTRAL_SPEED;
  runtime.loopRateMin = Number.POSITIVE_INFINITY;
  resetPractice();
  resetSpeed();
  armReps();
}

beforeEach(() => {
  vi.useFakeTimers();
  resetLoop();
});

afterEach(() => {
  vi.useRealTimers();
  runtime.video = null;
});

describe("onTimeUpdate", () => {
  it("leaves the video alone while the loop is off", () => {
    updateSettings({ enabled: false });
    const video = playFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(video.currentTime).toBe(LOOP_END);
    expect(playerState().stats.reps).toBe(0);
  });

  it("does nothing inside the loop", () => {
    const video = playFakeVideo({ paused: false, currentTime: MID_LOOP });
    onTimeUpdate();
    expect(video.currentTime).toBe(MID_LOOP);
    expect(playerState().stats.reps).toBe(0);
  });

  it("counts the end within its tolerance as reached", () => {
    const video = playFakeVideo({
      paused: false,
      currentTime: LOOP_END - LOOP_END_TOLERANCE_SECONDS,
    });
    onTimeUpdate();
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("records a repetition and starts the next pass at the end", () => {
    const video = playFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(playerState().stats.reps).toBe(1);
    expect(playerState().statsUndo).not.toBeNull();
    expect(video.currentTime).toBe(LOOP_START);
    expect(video.paused).toBe(false);
  });

  it("plays the next pass even when the video paused at the end", () => {
    const video = playFakeVideo({ paused: true, currentTime: LOOP_END });
    onTimeUpdate();
    expect(video.paused).toBe(false);
  });

  it("pauses for the gap and starts the next pass when it runs out", () => {
    updateGlobal({ tail: TAIL_SECONDS });
    const video = playFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(video.paused).toBe(true);
    expect(runtime.inTail).toBe(true);
    vi.advanceTimersByTime(TAIL_SECONDS * MS_PER_SECOND);
    expect(runtime.inTail).toBe(false);
    expect(video.currentTime).toBe(LOOP_START);
    expect(video.paused).toBe(false);
  });

  it("ignores time updates during the gap", () => {
    updateGlobal({ tail: TAIL_SECONDS });
    const video = playFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    onTimeUpdate();
    expect(playerState().stats.reps).toBe(1);
    expect(video.currentTime).toBe(LOOP_END);
  });

  it("does not restart after the gap when the loop was switched off meanwhile", () => {
    updateGlobal({ tail: TAIL_SECONDS });
    const video = playFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    updateSettings({ enabled: false });
    vi.advanceTimersByTime(TAIL_SECONDS * MS_PER_SECOND);
    expect(video.currentTime).toBe(LOOP_END);
    expect(video.paused).toBe(true);
  });

  it("pulls the playhead back when it is dragged well before the start", () => {
    const video = playFakeVideo({
      paused: false,
      currentTime: LOOP_START - SCRUB_BEFORE_START_TOLERANCE_SECONDS * 2,
    });
    onTimeUpdate();
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("tolerates a playhead just before the start", () => {
    const justBefore = LOOP_START - SCRUB_BEFORE_START_TOLERANCE_SECONDS / 2;
    const video = playFakeVideo({ paused: false, currentTime: justBefore });
    onTimeUpdate();
    expect(video.currentTime).toBe(justBefore);
  });

  it("ignores everything when no end is set", () => {
    updateSettings({ end: null });
    const video = playFakeVideo({ paused: false, currentTime: PLAYHEAD });
    onTimeUpdate();
    expect(video.currentTime).toBe(PLAYHEAD);
  });

  it("steps the ramp by one step on every new pass", () => {
    updateSettings({
      speedEnabled: true,
      speedStart: RAMP_START,
      speedStep: RAMP_STEP,
      speedTarget: RAMP_TARGET,
    });
    resetSpeed();
    const video = playFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(video.playbackRate).toBeCloseTo(RAMP_START + RAMP_STEP, SPEED_DIGITS);
  });

  it("stops the ramp at its target", () => {
    updateSettings({
      speedEnabled: true,
      speedStart: RAMP_TARGET,
      speedStep: RAMP_STEP,
      speedTarget: RAMP_TARGET,
    });
    resetSpeed();
    const video = playFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(video.playbackRate).toBeCloseTo(RAMP_TARGET, SPEED_DIGITS);
  });

  it("reapplies the fixed tempo on every new pass", () => {
    updateSettings({ constEnabled: true, constSpeed: LOOPER_SPEED });
    resetSpeed();
    const video = playFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(video.playbackRate).toBe(LOOPER_SPEED);
  });

  it("records the slowest rate seen during the pass as its tempo", () => {
    updateSettings({ constEnabled: true, constSpeed: FASTER_RATE });
    const video = playFakeVideo({
      paused: false,
      currentTime: MID_LOOP,
      playbackRate: SLOWER_RATE,
    });
    onTimeUpdate();
    video.playbackRate = FASTER_RATE;
    video.currentTime = LOOP_END;
    onTimeUpdate();
    expect(playerState().stats.bestTempo).toBe(SLOWER_RATE);
  });

  it("records no tempo when no tempo mode is on", () => {
    playFakeVideo({ paused: false, currentTime: LOOP_END, playbackRate: SLOWER_RATE });
    onTimeUpdate();
    expect(playerState().stats.reps).toBe(1);
    expect(playerState().stats.bestTempo).toBe(0);
  });
});

describe("the repetition counter", () => {
  const playToEnd = (video: { paused: boolean; currentTime: number }): void => {
    video.paused = false;
    video.currentTime = LOOP_END;
    onTimeUpdate();
  };

  it("counts down and stops the video after the last pass", () => {
    updateSettings({ loopReps: 2 });
    const video = playFakeVideo({ paused: false, currentTime: MID_LOOP });
    armReps();
    playToEnd(video);
    expect(playerState().repsLeft).toBe(1);
    expect(video.currentTime).toBe(LOOP_START);
    playToEnd(video);
    expect(playerState().repsLeft).toBe(0);
    expect(video.paused).toBe(true);
    expect(video.currentTime).toBe(LOOP_END);
  });
});
