import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  defaultGlobalSettings,
  defaultVideoSettings,
  emptyStats,
  LOOP_END_TOLERANCE_SECONDS,
  MS_PER_SECOND,
  SCRUB_BEFORE_START_TOLERANCE_SECONDS,
} from "../core";
import { useFakeVideo } from "../testing/fakeVideo";

import {
  onTimeUpdate,
  playFromStart,
  resumePlayback,
  stopPlayback,
  toggleLoopPlayback,
  togglePlayback,
} from "./loop";
import { resetPractice } from "./practice";
import { resetSpeed } from "./speed";
import { NEUTRAL_SPEED, store } from "./store";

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
const ENFORCE_WINDOW_MS = 240;
const SPEED_DIGITS = 5;

function resetLoop(): void {
  store.settings = {
    ...defaultVideoSettings(),
    enabled: true,
    start: LOOP_START,
    end: LOOP_END,
  };
  store.global = { ...defaultGlobalSettings(), tail: 0 };
  store.stats = emptyStats();
  store.statsUndo = null;
  store.videoId = null;
  store.inTail = false;
  store.tailTimer = null;
  store.desiredPlayState = null;
  store.appliedSpeed = null;
  store.externalSpeed = NEUTRAL_SPEED;
  store.loopRateMin = Number.POSITIVE_INFINITY;
  resetPractice();
  resetSpeed();
}

beforeEach(() => {
  vi.useFakeTimers();
  resetLoop();
});

afterEach(() => {
  vi.useRealTimers();
  store.video = null;
});

describe("toggleLoopPlayback", () => {
  it("pauses a playing video where it is", () => {
    const video = useFakeVideo({ paused: false, currentTime: PLAYHEAD });
    toggleLoopPlayback();
    expect(video.paused).toBe(true);
    expect(video.currentTime).toBe(PLAYHEAD);
  });

  it("plays a paused video from the loop start", () => {
    const video = useFakeVideo({ currentTime: PLAYHEAD });
    toggleLoopPlayback();
    expect(video.paused).toBe(false);
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("plays from the very beginning when no start is set", () => {
    store.settings.start = null;
    const video = useFakeVideo({ currentTime: PLAYHEAD });
    toggleLoopPlayback();
    expect(video.currentTime).toBe(0);
  });

  it("keeps the looper's tempo off the video while the loop is off", () => {
    store.settings = {
      ...store.settings,
      enabled: false,
      constEnabled: true,
      constSpeed: LOOPER_SPEED,
    };
    const video = useFakeVideo({ currentTime: PLAYHEAD });
    toggleLoopPlayback();
    expect(video.playbackRate).toBe(NEUTRAL_SPEED);
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("applies the looper's tempo while the loop is on", () => {
    store.settings = { ...store.settings, constEnabled: true, constSpeed: LOOPER_SPEED };
    const video = useFakeVideo({ currentTime: PLAYHEAD });
    toggleLoopPlayback();
    expect(video.playbackRate).toBe(LOOPER_SPEED);
  });
});

describe("play state enforcement", () => {
  it("pauses the video again when something restarts it right after a stop", () => {
    const video = useFakeVideo({ paused: false, currentTime: MID_LOOP });
    stopPlayback();
    video.paused = false;
    vi.advanceTimersByTime(ENFORCE_WINDOW_MS / 2);
    expect(video.paused).toBe(true);
  });

  it("lets go of the requested state once the enforcement window is over", () => {
    useFakeVideo({ paused: false, currentTime: MID_LOOP });
    stopPlayback();
    vi.advanceTimersByTime(ENFORCE_WINDOW_MS);
    expect(store.desiredPlayState).toBeNull();
  });
});

describe("resumePlayback", () => {
  it("plays on from where the video stands inside the loop", () => {
    const video = useFakeVideo({ currentTime: MID_LOOP });
    resumePlayback();
    expect(video.paused).toBe(false);
    expect(video.currentTime).toBe(MID_LOOP);
  });

  it("starts the next pass when the video stands at the loop end", () => {
    const video = useFakeVideo({ currentTime: LOOP_END });
    resumePlayback();
    expect(video.paused).toBe(false);
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("does not jump back while the loop is off", () => {
    store.settings.enabled = false;
    const video = useFakeVideo({ currentTime: LOOP_END });
    resumePlayback();
    expect(video.currentTime).toBe(LOOP_END);
  });

  it("cancels a running gap", () => {
    store.global.tail = TAIL_SECONDS;
    const video = useFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(store.inTail).toBe(true);
    resumePlayback();
    expect(store.inTail).toBe(false);
    vi.advanceTimersByTime(TAIL_SECONDS * MS_PER_SECOND);
    expect(video.paused).toBe(false);
  });
});

describe("togglePlayback", () => {
  it("resumes a paused video, starting the next pass at the loop end", () => {
    const video = useFakeVideo({ currentTime: LOOP_END });
    togglePlayback();
    expect(video.paused).toBe(false);
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("pauses a playing video where it stands", () => {
    const video = useFakeVideo({ paused: false, currentTime: MID_LOOP });
    togglePlayback();
    expect(video.paused).toBe(true);
    expect(video.currentTime).toBe(MID_LOOP);
  });

  it("does nothing without a video", () => {
    expect(() => {
      togglePlayback();
    }).not.toThrow();
    expect(store.desiredPlayState).toBeNull();
  });
});

describe("playFromStart", () => {
  it("seeks to the loop start and plays", () => {
    const video = useFakeVideo({ currentTime: PLAYHEAD });
    playFromStart();
    expect(video.currentTime).toBe(LOOP_START);
    expect(video.paused).toBe(false);
  });
});

describe("onTimeUpdate", () => {
  it("leaves the video alone while the loop is off", () => {
    store.settings.enabled = false;
    const video = useFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(video.currentTime).toBe(LOOP_END);
    expect(store.stats.reps).toBe(0);
  });

  it("does nothing inside the loop", () => {
    const video = useFakeVideo({ paused: false, currentTime: MID_LOOP });
    onTimeUpdate();
    expect(video.currentTime).toBe(MID_LOOP);
    expect(store.stats.reps).toBe(0);
  });

  it("counts the end within its tolerance as reached", () => {
    const video = useFakeVideo({
      paused: false,
      currentTime: LOOP_END - LOOP_END_TOLERANCE_SECONDS,
    });
    onTimeUpdate();
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("records a repetition and starts the next pass at the end", () => {
    const video = useFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(store.stats.reps).toBe(1);
    expect(store.statsUndo).not.toBeNull();
    expect(video.currentTime).toBe(LOOP_START);
    expect(video.paused).toBe(false);
  });

  it("plays the next pass even when the video paused at the end", () => {
    const video = useFakeVideo({ paused: true, currentTime: LOOP_END });
    onTimeUpdate();
    expect(video.paused).toBe(false);
  });

  it("pauses for the gap and starts the next pass when it runs out", () => {
    store.global.tail = TAIL_SECONDS;
    const video = useFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(video.paused).toBe(true);
    expect(store.inTail).toBe(true);
    vi.advanceTimersByTime(TAIL_SECONDS * MS_PER_SECOND);
    expect(store.inTail).toBe(false);
    expect(video.currentTime).toBe(LOOP_START);
    expect(video.paused).toBe(false);
  });

  it("ignores time updates during the gap", () => {
    store.global.tail = TAIL_SECONDS;
    const video = useFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    onTimeUpdate();
    expect(store.stats.reps).toBe(1);
    expect(video.currentTime).toBe(LOOP_END);
  });

  it("does not restart after the gap when the loop was switched off meanwhile", () => {
    store.global.tail = TAIL_SECONDS;
    const video = useFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    store.settings.enabled = false;
    vi.advanceTimersByTime(TAIL_SECONDS * MS_PER_SECOND);
    expect(video.currentTime).toBe(LOOP_END);
    expect(video.paused).toBe(true);
  });

  it("pulls the playhead back when it is dragged well before the start", () => {
    const video = useFakeVideo({
      paused: false,
      currentTime: LOOP_START - SCRUB_BEFORE_START_TOLERANCE_SECONDS * 2,
    });
    onTimeUpdate();
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("tolerates a playhead just before the start", () => {
    const justBefore = LOOP_START - SCRUB_BEFORE_START_TOLERANCE_SECONDS / 2;
    const video = useFakeVideo({ paused: false, currentTime: justBefore });
    onTimeUpdate();
    expect(video.currentTime).toBe(justBefore);
  });

  it("ignores everything when no end is set", () => {
    store.settings.end = null;
    const video = useFakeVideo({ paused: false, currentTime: PLAYHEAD });
    onTimeUpdate();
    expect(video.currentTime).toBe(PLAYHEAD);
  });

  it("steps the ramp by one step on every new pass", () => {
    store.settings = {
      ...store.settings,
      speedEnabled: true,
      speedStart: RAMP_START,
      speedStep: RAMP_STEP,
      speedTarget: RAMP_TARGET,
    };
    resetSpeed();
    const video = useFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(video.playbackRate).toBeCloseTo(RAMP_START + RAMP_STEP, SPEED_DIGITS);
  });

  it("stops the ramp at its target", () => {
    store.settings = {
      ...store.settings,
      speedEnabled: true,
      speedStart: RAMP_TARGET,
      speedStep: RAMP_STEP,
      speedTarget: RAMP_TARGET,
    };
    resetSpeed();
    const video = useFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(video.playbackRate).toBeCloseTo(RAMP_TARGET, SPEED_DIGITS);
  });

  it("reapplies the fixed tempo on every new pass", () => {
    store.settings = { ...store.settings, constEnabled: true, constSpeed: LOOPER_SPEED };
    resetSpeed();
    const video = useFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(video.playbackRate).toBe(LOOPER_SPEED);
  });

  it("records the slowest rate seen during the pass as its tempo", () => {
    store.settings = { ...store.settings, constEnabled: true, constSpeed: FASTER_RATE };
    const video = useFakeVideo({ paused: false, currentTime: MID_LOOP, playbackRate: SLOWER_RATE });
    onTimeUpdate();
    video.playbackRate = FASTER_RATE;
    video.currentTime = LOOP_END;
    onTimeUpdate();
    expect(store.stats.bestTempo).toBe(SLOWER_RATE);
  });

  it("records no tempo when no tempo mode is on", () => {
    useFakeVideo({ paused: false, currentTime: LOOP_END, playbackRate: SLOWER_RATE });
    onTimeUpdate();
    expect(store.stats.reps).toBe(1);
    expect(store.stats.bestTempo).toBe(0);
  });
});
