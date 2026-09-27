import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { defaultVideoSettings, emptyStats, type SavedEntry } from "../core";
import { SAVED_LIST_KEY, videoSettingsKey, videoStatsKey } from "../storage";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { loadEntryFragment, loadFragment, removeSaved, setEnabled } from "./actions";
import { applySpeedMode } from "./speed";
import { NEUTRAL_SPEED, store } from "./store";

const YOUTUBE_SPEED = 2;
const LOOPER_SPEED = 0.5;

describe("setEnabled", () => {
  beforeEach(() => {
    store.videoId = null;
    store.settings = { ...defaultVideoSettings(), enabled: true, constEnabled: true };
    store.settings.constSpeed = LOOPER_SPEED;
    store.externalSpeed = YOUTUBE_SPEED;
    store.appliedSpeed = null;
    store.video = { playbackRate: YOUTUBE_SPEED } as HTMLVideoElement;
    applySpeedMode();
  });

  afterEach(() => {
    store.video = null;
    store.externalSpeed = NEUTRAL_SPEED;
  });

  it("hands the rate back to YouTube when switched off", () => {
    expect(store.video?.playbackRate).toBe(LOOPER_SPEED);
    setEnabled(false);
    expect(store.video?.playbackRate).toBe(YOUTUBE_SPEED);
  });

  it("takes the rate over again when switched back on", () => {
    setEnabled(false);
    setEnabled(true);
    expect(store.video?.playbackRate).toBe(LOOPER_SPEED);
  });
});

const VIDEO_ID = "video";
const OTHER_VIDEO_ID = "other-video";
const FRAGMENT = { id: "f1", start: 1, end: 2, comment: "" };
const PLAYED_SECONDS = 30;

describe("removeSaved", () => {
  beforeEach(() => {
    installChromeMock({
      [SAVED_LIST_KEY]: [],
      [videoSettingsKey(VIDEO_ID)]: { ...defaultVideoSettings(), fragments: [FRAGMENT] },
      [videoStatsKey(VIDEO_ID)]: { seconds: PLAYED_SECONDS },
    });
    store.videoId = VIDEO_ID;
    store.settings = { ...defaultVideoSettings(), start: 1, end: 2, fragments: [FRAGMENT] };
    store.stats = { ...emptyStats(), seconds: PLAYED_SECONDS };
  });

  afterEach(() => {
    store.videoId = null;
    uninstallChromeMock();
  });

  it("clears what is on screen for the video that was open", async () => {
    await removeSaved(VIDEO_ID);
    expect(store.settings.fragments).toEqual([]);
    expect(store.settings.start).toBeNull();
    expect(store.stats.seconds).toBe(0);
  });

  it("leaves the open video untouched when another one goes", async () => {
    await removeSaved(OTHER_VIDEO_ID);
    expect(store.settings.fragments).toEqual([FRAGMENT]);
    expect(store.stats.seconds).toBe(PLAYED_SECONDS);
  });
});

const NOTED = { id: "f2", start: 12.5, end: 18, comment: "bend" };
const SEEK_FROM = 40;

const savedEntry = (videoId: string): SavedEntry => ({
  ...defaultVideoSettings(),
  videoId,
  title: "A song",
  savedAt: 1,
  fragments: [FRAGMENT, NOTED],
});

describe("loading a fragment", () => {
  let mock: ChromeMock;

  beforeEach(() => {
    mock = installChromeMock({ [SAVED_LIST_KEY]: [] });
    store.videoId = VIDEO_ID;
    store.settings = { ...defaultVideoSettings(), fragments: [FRAGMENT, NOTED] };
    store.video = { currentTime: SEEK_FROM, playbackRate: NEUTRAL_SPEED } as HTMLVideoElement;
    vi.stubGlobal("location", { href: "" });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    store.video = null;
    store.videoId = null;
    uninstallChromeMock();
  });

  it("switches the looper on and jumps to the fragment's start", () => {
    loadFragment(NOTED);
    expect(store.settings.enabled).toBe(true);
    expect(store.settings.start).toBe(NOTED.start);
    expect(store.settings.end).toBe(NOTED.end);
    expect(store.video?.currentTime).toBe(NOTED.start);
  });

  it("loops a note's fragment on the video already open", async () => {
    const applied = await loadEntryFragment(savedEntry(VIDEO_ID), NOTED);
    expect(applied).toBe(true);
    expect(store.settings.enabled).toBe(true);
    expect(store.settings.start).toBe(NOTED.start);
    expect(store.video?.currentTime).toBe(NOTED.start);
  });

  it("stages the fragment switched on and opens another video at its start", async () => {
    const applied = await loadEntryFragment(savedEntry(OTHER_VIDEO_ID), NOTED);
    expect(applied).toBe(false);
    expect(location.href).toBe(`https://www.youtube.com/watch?v=${OTHER_VIDEO_ID}&t=12s`);
    expect(mock.store[videoSettingsKey(OTHER_VIDEO_ID)]).toMatchObject({
      enabled: true,
      start: NOTED.start,
      end: NOTED.end,
    });
  });
});
