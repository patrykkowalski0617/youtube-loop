// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings, defaultVideoSettings } from "../core";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { type FakeVideo, playFakeVideo } from "../testing/fakeVideo";
import { flushAsync } from "../testing/flush";

import {
  loadFragment,
  loopRange,
  setDocked,
  setEnabled,
  toggleEnabled,
  unloadFragment,
} from "./loopActions";
import { NEUTRAL_SPEED, runtime } from "./runtime";
import { applySpeedMode } from "./speed";
import { playerState, setPlayerState, updateSettings } from "./store";

const YOUTUBE_SPEED = 2;
const LOOPER_SPEED = 0.5;
const NOTED = { id: "f2", start: 12.5, end: 18, comment: "bend" };
const SLOW = 0.5;

let video: FakeVideo;

beforeEach(() => {
  installChromeMock();
  video = playFakeVideo({ paused: false, currentTime: 50 });
  runtime.appliedSpeed = null;
  runtime.externalSpeed = NEUTRAL_SPEED;
  setPlayerState({
    videoId: "video",
    docked: true,
    global: defaultGlobalSettings(),
    settings: defaultVideoSettings(),
  });
});

afterEach(async () => {
  await flushAsync();
  runtime.video = null;
  setPlayerState({ videoId: null, docked: false, settings: defaultVideoSettings() });
  uninstallChromeMock();
});

describe("setEnabled", () => {
  beforeEach(() => {
    setPlayerState({
      videoId: null,
      settings: { ...defaultVideoSettings(), enabled: true, constEnabled: true },
    });
    updateSettings({ constSpeed: LOOPER_SPEED });
    runtime.externalSpeed = YOUTUBE_SPEED;
    runtime.appliedSpeed = null;
    runtime.video = { playbackRate: YOUTUBE_SPEED } as HTMLVideoElement;
    applySpeedMode();
  });

  afterEach(() => {
    runtime.video = null;
    runtime.externalSpeed = NEUTRAL_SPEED;
  });

  it("hands the rate back to YouTube when switched off", () => {
    expect(runtime.video?.playbackRate).toBe(LOOPER_SPEED);
    setEnabled(false);
    expect(runtime.video?.playbackRate).toBe(YOUTUBE_SPEED);
  });

  it("takes the rate over again when switched back on", () => {
    setEnabled(false);
    setEnabled(true);
    expect(runtime.video?.playbackRate).toBe(LOOPER_SPEED);
  });
});

describe("the loop", () => {
  it("loops a range from its start, unless the video is already inside", () => {
    loopRange(10, 20);
    expect(playerState().settings).toMatchObject({ start: 10, end: 20, enabled: true });
    expect(video.currentTime).toBe(10);
    video.currentTime = 15;
    loopRange(12, 20);
    expect(video.currentTime).toBe(15);
  });

  it("forgets the range when its fragment is unloaded", () => {
    loopRange(10, 20);
    unloadFragment();
    expect(playerState().settings).toMatchObject({ start: null, end: null, enabled: false });
  });

  it("gives the video its own speed back while the panel is put away", () => {
    updateSettings({ constEnabled: true, constSpeed: SLOW });
    loopRange(10, 20);
    expect(video.playbackRate).toBe(SLOW);
    setDocked(false);
    expect(video.playbackRate).toBe(NEUTRAL_SPEED);
    setDocked(true);
    expect(video.playbackRate).toBe(SLOW);
  });

  it("flips the loop with toggleEnabled", () => {
    toggleEnabled();
    expect(playerState().settings.enabled).toBe(true);
    toggleEnabled();
    expect(playerState().settings.enabled).toBe(false);
  });

  it("switches the looper on and jumps to the fragment's start", () => {
    loadFragment(NOTED);
    expect(playerState().settings.enabled).toBe(true);
    expect(playerState().settings.start).toBe(NOTED.start);
    expect(playerState().settings.end).toBe(NOTED.end);
    expect(video.currentTime).toBe(NOTED.start);
  });
});
