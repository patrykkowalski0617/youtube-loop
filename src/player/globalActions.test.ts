// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings, defaultVideoSettings } from "../core";
import { GLOBAL_SETTINGS_KEY } from "../storage";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { type FakeVideo, playFakeVideo } from "../testing/fakeVideo";
import { flushAsync } from "../testing/flush";

import {
  loopRange,
  moveWindow,
  persistWindows,
  setAppLanguage,
  setChordLatency,
  setDocked,
  setLoopReps,
  setNeckRange,
  setPerformanceMode,
  setSharedRange,
  setShowIntervals,
  setSpeedMode,
  setTargetsAhead,
  setVideoOff,
  setWindowMode,
  unloadFragment,
} from "./actions";
import { NEUTRAL_SPEED, runtime } from "./runtime";
import { playerState, setPlayerState, updateSettings } from "./store";

const SLOW = 0.5;

let mock: ChromeMock;
let video: FakeVideo;

beforeEach(() => {
  mock = installChromeMock();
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

describe("settings shared by all videos", () => {
  it("are changed and stored", async () => {
    setShowIntervals(true);
    setPerformanceMode("light");
    setSharedRange(true);
    setVideoOff(true);
    setTargetsAhead(true);
    setNeckRange({ start: 2, end: 9 });
    setChordLatency(120);
    setAppLanguage("pl");
    const expected = {
      showIntervals: true,
      performance: "light",
      sharedRange: true,
      videoOff: true,
      targetsAhead: true,
      neckRange: { start: 2, end: 9 },
      chordLatency: 120,
      lang: "pl",
    };
    expect(playerState().global).toMatchObject(expected);
    await flushAsync();
    expect(mock.store[GLOBAL_SETTINGS_KEY]).toMatchObject(expected);
    setAppLanguage("en");
  });

  it("ignore a latency that is not a number", () => {
    setChordLatency(Number.NaN);
    expect(playerState().global.chordLatency).toBe(defaultGlobalSettings().chordLatency);
  });

  it("store a window's place only once it is let go", async () => {
    setWindowMode("piano", "open");
    await flushAsync();
    moveWindow("piano", { x: 0.3, y: 0.4 });
    await flushAsync();
    const stored = ["windows", "piano", "spot"];
    expect(mock.store[GLOBAL_SETTINGS_KEY]).toHaveProperty(stored, null);
    persistWindows();
    await flushAsync();
    expect(mock.store[GLOBAL_SETTINGS_KEY]).toHaveProperty(stored, { x: 0.3, y: 0.4 });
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
});

describe("repetitions", () => {
  it("keep the count from before a tempo ramp", () => {
    setLoopReps(5);
    setPlayerState({ repsLeft: 3 });
    setSpeedMode("ramp");
    expect(playerState().repsLeft).not.toBe(3);
    setSpeedMode("off");
    expect(playerState().repsLeft).toBe(3);
  });

  it("are never fewer than the ramp needs to reach its tempo", () => {
    updateSettings({ speedStart: 0.5, speedTarget: 1, speedStep: 0.1 });
    setSpeedMode("ramp");
    setLoopReps(1);
    expect(playerState().repsLeft).toBeGreaterThanOrEqual(5);
    setLoopReps(50);
    expect(playerState().repsLeft).toBe(50);
  });
});
