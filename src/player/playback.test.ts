import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { defaultGlobalSettings, defaultVideoSettings, emptyStats, MS_PER_SECOND } from "../core";
import { playFakeVideo } from "../testing/fakeVideo";

import { onTimeUpdate } from "./loop";
import { playFromStart, resumePlayback, toggleLoopPlayback, togglePlayback } from "./playback";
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
const TAIL_SECONDS = 2;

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

describe("toggleLoopPlayback", () => {
  it("pauses a playing video where it is", () => {
    const video = playFakeVideo({ paused: false, currentTime: PLAYHEAD });
    toggleLoopPlayback();
    expect(video.paused).toBe(true);
    expect(video.currentTime).toBe(PLAYHEAD);
  });

  it("plays a paused video from the loop start", () => {
    const video = playFakeVideo({ currentTime: PLAYHEAD });
    toggleLoopPlayback();
    expect(video.paused).toBe(false);
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("plays from the very beginning when no start is set", () => {
    updateSettings({ start: null });
    const video = playFakeVideo({ currentTime: PLAYHEAD });
    toggleLoopPlayback();
    expect(video.currentTime).toBe(0);
  });

  it("keeps the looper's tempo off the video while the loop is off", () => {
    updateSettings({ enabled: false, constEnabled: true, constSpeed: LOOPER_SPEED });
    const video = playFakeVideo({ currentTime: PLAYHEAD });
    toggleLoopPlayback();
    expect(video.playbackRate).toBe(NEUTRAL_SPEED);
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("applies the looper's tempo while the loop is on", () => {
    updateSettings({ constEnabled: true, constSpeed: LOOPER_SPEED });
    const video = playFakeVideo({ currentTime: PLAYHEAD });
    toggleLoopPlayback();
    expect(video.playbackRate).toBe(LOOPER_SPEED);
  });
});

describe("resumePlayback", () => {
  it("plays on from where the video stands inside the loop", () => {
    const video = playFakeVideo({ currentTime: MID_LOOP });
    resumePlayback();
    expect(video.paused).toBe(false);
    expect(video.currentTime).toBe(MID_LOOP);
  });

  it("starts the next pass when the video stands at the loop end", () => {
    const video = playFakeVideo({ currentTime: LOOP_END });
    resumePlayback();
    expect(video.paused).toBe(false);
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("does not jump back while the loop is off", () => {
    updateSettings({ enabled: false });
    const video = playFakeVideo({ currentTime: LOOP_END });
    resumePlayback();
    expect(video.currentTime).toBe(LOOP_END);
  });

  it("cancels a running gap", () => {
    updateGlobal({ tail: TAIL_SECONDS });
    const video = playFakeVideo({ paused: false, currentTime: LOOP_END });
    onTimeUpdate();
    expect(runtime.inTail).toBe(true);
    resumePlayback();
    expect(runtime.inTail).toBe(false);
    vi.advanceTimersByTime(TAIL_SECONDS * MS_PER_SECOND);
    expect(video.paused).toBe(false);
  });

  it("starts a fresh run when a spent loop is played again", () => {
    updateSettings({ loopReps: 2 });
    const video = playFakeVideo({ currentTime: LOOP_END });
    setPlayerState({ repsLeft: 0 });
    resumePlayback();
    expect(playerState().repsLeft).toBe(2);
    expect(video.currentTime).toBe(LOOP_START);
  });
});

describe("togglePlayback", () => {
  it("resumes a paused video, starting the next pass at the loop end", () => {
    const video = playFakeVideo({ currentTime: LOOP_END });
    togglePlayback();
    expect(video.paused).toBe(false);
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("pauses a playing video where it stands", () => {
    const video = playFakeVideo({ paused: false, currentTime: MID_LOOP });
    togglePlayback();
    expect(video.paused).toBe(true);
    expect(video.currentTime).toBe(MID_LOOP);
  });

  it("does nothing without a video", () => {
    expect(() => {
      togglePlayback();
    }).not.toThrow();
    expect(runtime.desiredPlayState).toBeNull();
  });
});

describe("playFromStart", () => {
  it("seeks to the loop start and plays", () => {
    const video = playFakeVideo({ currentTime: PLAYHEAD });
    playFromStart();
    expect(video.currentTime).toBe(LOOP_START);
    expect(video.paused).toBe(false);
  });
});
