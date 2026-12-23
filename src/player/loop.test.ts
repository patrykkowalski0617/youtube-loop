import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { defaultVideoSettings } from "../core";

import { toggleLoopPlayback } from "./loop";
import { NEUTRAL_SPEED, store } from "./store";

const LOOP_START = 12;
const PLAYHEAD = 30;
const LOOPER_SPEED = 0.5;

interface FakeVideo {
  paused: boolean;
  currentTime: number;
  playbackRate: number;
  play: () => Promise<void>;
  pause: () => void;
}

function fakeVideo(paused: boolean): FakeVideo {
  const video: FakeVideo = {
    paused,
    currentTime: PLAYHEAD,
    playbackRate: NEUTRAL_SPEED,
    play: () => {
      video.paused = false;
      return Promise.resolve();
    },
    pause: () => {
      video.paused = true;
    },
  };
  return video;
}

const useVideo = (paused: boolean): FakeVideo => {
  const video = fakeVideo(paused);
  store.video = video as unknown as HTMLVideoElement;
  return video;
};

describe("toggleLoopPlayback", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    store.settings = { ...defaultVideoSettings(), enabled: true, start: LOOP_START };
    store.desiredPlayState = null;
    store.appliedSpeed = null;
  });

  afterEach(() => {
    vi.useRealTimers();
    store.video = null;
  });

  it("pauses a playing video where it is", () => {
    const video = useVideo(false);
    toggleLoopPlayback();
    expect(video.paused).toBe(true);
    expect(video.currentTime).toBe(PLAYHEAD);
  });

  it("plays a paused video from the loop start", () => {
    const video = useVideo(true);
    toggleLoopPlayback();
    expect(video.paused).toBe(false);
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("plays from the very beginning when no start is set", () => {
    store.settings.start = null;
    const video = useVideo(true);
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
    const video = useVideo(true);
    toggleLoopPlayback();
    expect(video.playbackRate).toBe(NEUTRAL_SPEED);
    expect(video.currentTime).toBe(LOOP_START);
  });

  it("applies the looper's tempo while the loop is on", () => {
    store.settings = { ...store.settings, constEnabled: true, constSpeed: LOOPER_SPEED };
    const video = useVideo(true);
    toggleLoopPlayback();
    expect(video.playbackRate).toBe(LOOPER_SPEED);
  });
});
