import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  defaultGlobalSettings,
  defaultVideoSettings,
  emptyHistory,
  emptyStats,
  SPEED_MAX,
} from "../core";
import { GLOBAL_SETTINGS_KEY, TAGS_KEY, videoSettingsKey, videoStatsKey } from "../storage";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { runtime } from "./runtime";
import { playerState, playerStore, setPlayerState } from "./store";
import { adoptPulledData, loadForVideo } from "./videoLoading";

const LOOPER_SPEED = 0.5;
const VIDEO_ID = "video";
const OTHER_VIDEO_ID = "other-video";
const FRAGMENT = { id: "f1", start: 1, end: 2, comment: "" };
const PLAYED_SECONDS = 30;
const TAIL = 3;
const CLEAN_TAG = "Blues";

describe("loading a video", () => {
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

  it("loads the settings and the stats of a video and resets its history", async () => {
    setPlayerState({
      statsUndo: emptyStats(),
      markHistory: {
        ...emptyHistory(),
        past: [{ fragments: [FRAGMENT], points: [], grid: null, rowStarts: [] }],
      },
    });
    await loadForVideo(VIDEO_ID);
    expect(playerState().videoId).toBe(VIDEO_ID);
    expect(playerState().settings).toMatchObject({ start: 1, end: 2 });
    expect(playerState().stats.seconds).toBe(PLAYED_SECONDS);
    expect(playerState().statsUndo).toBeNull();
    expect(playerState().markHistory).toEqual(emptyHistory());
  });

  it("keeps the climbed speed when synced data changes nothing about the pass", async () => {
    await loadForVideo(VIDEO_ID);
    setPlayerState({ currentSpeed: LOOPER_SPEED });
    await adoptPulledData();
    expect(playerState().currentSpeed).toBe(LOOPER_SPEED);
  });

  it("restarts the pass when synced data brings another tempo", async () => {
    await loadForVideo(VIDEO_ID);
    setPlayerState({ currentSpeed: LOOPER_SPEED });
    await chrome.storage.local.set({
      [videoSettingsKey(VIDEO_ID)]: { ...playerState().settings, speedStart: SPEED_MAX },
    });
    await adoptPulledData();
    expect(playerState().currentSpeed).toBe(SPEED_MAX);
  });

  it("resets to defaults for a page without a video", async () => {
    setPlayerState({ settings: { ...defaultVideoSettings(), start: 5 } });
    await loadForVideo(null);
    expect(playerState().videoId).toBeNull();
    expect(playerState().settings.start).toBeNull();
  });

  it("drops a load that a newer navigation overtook", async () => {
    const first = loadForVideo(VIDEO_ID);
    const second = loadForVideo(OTHER_VIDEO_ID);
    let statsWrites = 0;
    const stop = playerStore.subscribe((state, previous) => {
      if (state.stats !== previous.stats) statsWrites += 1;
    });
    await Promise.all([first, second]);
    stop();
    expect(playerState().videoId).toBe(OTHER_VIDEO_ID);
    expect(playerState().stats.seconds).toBe(0);
    expect(statsWrites).toBe(1);
  });
});
