// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { DEFAULT_TAIL_SECONDS, defaultGlobalSettings, defaultVideoSettings } from "../core";
import { GLOBAL_SETTINGS_KEY, TAGS_KEY, videoSettingsKey, videoStatsKey } from "../storage";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { playFakeVideo } from "../testing/fakeVideo";
import { flushAsync } from "../testing/flush";

import {
  loadGlobal,
  setAppLanguage,
  setChordLatency,
  setNeckRange,
  setPerformanceMode,
  setSharedRange,
  setShowIntervals,
  setTail,
  setTargetsAhead,
  setVideoOff,
} from "./globalActions";
import { NEUTRAL_SPEED, runtime } from "./runtime";
import { playerState, setPlayerState } from "./store";

const VIDEO_ID = "video";
const PLAYED_SECONDS = 30;
const NEGATIVE = -1;
const TAIL = 3;
const CLEAN_TAG = "Blues";

let mock: ChromeMock;

beforeEach(() => {
  mock = installChromeMock();
  playFakeVideo({ paused: false, currentTime: 50 });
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

  it("keep a valid gap and fall back to the default for a negative one", async () => {
    setTail(TAIL);
    expect(playerState().global.tail).toBe(TAIL);
    setTail(NEGATIVE);
    expect(playerState().global.tail).toBe(DEFAULT_TAIL_SECONDS);
    await flushAsync();
    expect(mock.store[GLOBAL_SETTINGS_KEY]).toMatchObject({ tail: DEFAULT_TAIL_SECONDS });
  });
});

describe("loadGlobal", () => {
  beforeEach(() => {
    installChromeMock({
      [videoSettingsKey(VIDEO_ID)]: { ...defaultVideoSettings(), start: 1, end: 2 },
      [videoStatsKey(VIDEO_ID)]: { seconds: PLAYED_SECONDS },
      [GLOBAL_SETTINGS_KEY]: { ...defaultGlobalSettings(), tail: TAIL },
      [TAGS_KEY]: [{ name: CLEAN_TAG, hue: 0 }],
    });
    setPlayerState({ videoId: null });
    runtime.video = null;
    setPlayerState({ settings: defaultVideoSettings() });
  });

  afterEach(() => {
    setPlayerState({ videoId: null, tags: [], global: defaultGlobalSettings() });
    uninstallChromeMock();
  });

  it("loads the global settings and the tag registry", async () => {
    await loadGlobal();
    expect(playerState().global.tail).toBe(TAIL);
    expect(playerState().tags.map((tag) => tag.name)).toEqual([CLEAN_TAG]);
  });
});
