import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  DEFAULT_CONST_SPEED,
  DEFAULT_SPEED_START,
  DEFAULT_SPEED_STEP,
  DEFAULT_SPEED_TARGET,
  DEFAULT_TAIL_SECONDS,
  defaultGlobalSettings,
  defaultVideoSettings,
  emptyHistory,
  emptyStats,
  type SavedEntry,
  SPEED_MAX,
  SPEED_MIN,
} from "../core";
import {
  GLOBAL_SETTINGS_KEY,
  SAVED_LIST_KEY,
  TAGS_KEY,
  videoSettingsKey,
  videoStatsKey,
} from "../storage";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import {
  addTagTo,
  adoptPulledData,
  advanceSegment,
  loadEntry,
  loadEntryFragment,
  loadForVideo,
  loadFragment,
  loadGlobal,
  removeSaved,
  removeTagFrom,
  renameTag,
  setConstSpeed,
  setEnabled,
  setEnd,
  setEndFromVideo,
  setSpeedMode,
  setSpeedStart,
  setSpeedStep,
  setSpeedTarget,
  setStart,
  setStartFromVideo,
  setTail,
  toggleEnabled,
} from "./actions";
import { NEUTRAL_SPEED, runtime } from "./runtime";
import { applySpeedMode } from "./speed";
import { playerState, playerStore, setPlayerState, updateSettings } from "./store";

const YOUTUBE_SPEED = 2;
const LOOPER_SPEED = 0.5;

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
    setPlayerState({ videoId: VIDEO_ID });
    setPlayerState({
      settings: { ...defaultVideoSettings(), start: 1, end: 2, fragments: [FRAGMENT] },
    });
    setPlayerState({ stats: { ...emptyStats(), seconds: PLAYED_SECONDS } });
  });

  afterEach(() => {
    setPlayerState({ videoId: null });
    uninstallChromeMock();
  });

  it("clears what is on screen for the video that was open", async () => {
    await removeSaved(VIDEO_ID);
    expect(playerState().settings.fragments).toEqual([]);
    expect(playerState().settings.start).toBeNull();
    expect(playerState().stats.seconds).toBe(0);
  });

  it("leaves the open video untouched when another one goes", async () => {
    await removeSaved(OTHER_VIDEO_ID);
    expect(playerState().settings.fragments).toEqual([FRAGMENT]);
    expect(playerState().stats.seconds).toBe(PLAYED_SECONDS);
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
    setPlayerState({
      videoId: VIDEO_ID,
      settings: { ...defaultVideoSettings(), fragments: [FRAGMENT, NOTED] },
    });
    runtime.video = { currentTime: SEEK_FROM, playbackRate: NEUTRAL_SPEED } as HTMLVideoElement;
    vi.stubGlobal("location", { href: "" });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    runtime.video = null;
    setPlayerState({ videoId: null });
    uninstallChromeMock();
  });

  it("switches the looper on and jumps to the fragment's start", () => {
    loadFragment(NOTED);
    expect(playerState().settings.enabled).toBe(true);
    expect(playerState().settings.start).toBe(NOTED.start);
    expect(playerState().settings.end).toBe(NOTED.end);
    expect(runtime.video?.currentTime).toBe(NOTED.start);
  });

  it("loops a note's fragment on the video already open", async () => {
    const applied = await loadEntryFragment(savedEntry(VIDEO_ID), NOTED);
    expect(applied).toBe(true);
    expect(playerState().settings.enabled).toBe(true);
    expect(playerState().settings.start).toBe(NOTED.start);
    expect(runtime.video?.currentTime).toBe(NOTED.start);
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

const SETTER_VIDEO_ID = "setter-video";
const UNROUNDED_TIME = 12.3456;
const ROUNDED_TIME = 12.35;
const TOO_FAST = 9;
const TOO_SLOW = 0.01;
const MID_SPEED = 0.8;
const NEGATIVE = -1;
const PLAYHEAD = 42.42;
const TAIL = 3;
const NEW_TAG = "  Blues  ";
const CLEAN_TAG = "Blues";
const RENAMED_TAG = "Soul";

describe("settings setters", () => {
  let mock: ChromeMock;
  let writes: number;
  let unsubscribe: () => void;

  beforeEach(() => {
    mock = installChromeMock({});
    setPlayerState({
      videoId: SETTER_VIDEO_ID,
      settings: defaultVideoSettings(),
      global: defaultGlobalSettings(),
    });
    runtime.video = null;
    writes = 0;
    unsubscribe = playerStore.subscribe(() => {
      writes += 1;
    });
  });

  afterEach(() => {
    unsubscribe();
    setPlayerState({ videoId: null });
    runtime.video = null;
    uninstallChromeMock();
  });

  it("rounds a start and an end to the time step", () => {
    setStart(UNROUNDED_TIME);
    setEnd(UNROUNDED_TIME);
    expect(playerState().settings.start).toBe(ROUNDED_TIME);
    expect(playerState().settings.end).toBe(ROUNDED_TIME);
  });

  it("clears a start or an end that is not a number", () => {
    updateSettings({ start: 1 });
    setStart(Number.NaN);
    setEnd(null);
    expect(playerState().settings.start).toBeNull();
    expect(playerState().settings.end).toBeNull();
  });

  it("persists the video settings", async () => {
    setStart(UNROUNDED_TIME);
    await flushAsync();
    expect(mock.store[videoSettingsKey(SETTER_VIDEO_ID)]).toMatchObject({ start: ROUNDED_TIME });
  });

  it("persists nothing for a page without a video id", async () => {
    setPlayerState({ videoId: null });
    setStart(UNROUNDED_TIME);
    await flushAsync();
    expect(Object.keys(mock.store)).toEqual([]);
  });

  it("takes the start and the end from the playhead", () => {
    runtime.video = { currentTime: PLAYHEAD } as HTMLVideoElement;
    setStartFromVideo();
    setEndFromVideo();
    expect(playerState().settings.start).toBe(PLAYHEAD);
    expect(playerState().settings.end).toBe(PLAYHEAD);
  });

  it("moves on to the segment after the marked end", () => {
    runtime.video = { duration: 100 } as HTMLVideoElement;
    updateSettings({ start: 10, end: 20 });
    advanceSegment();
    expect(playerState().settings).toMatchObject({ start: 19, end: 25 });
  });

  it("stays put when there is no end to move on from", () => {
    updateSettings({ start: 10, end: null });
    advanceSegment();
    expect(playerState().settings.start).toBe(10);
    expect(writes).toBe(1);
  });

  it("takes nothing from the playhead without a video", () => {
    setStartFromVideo();
    expect(playerState().settings.start).toBeNull();
    expect(writes).toBe(0);
  });

  it("keeps a valid gap and falls back to the default for a negative one", async () => {
    setTail(TAIL);
    expect(playerState().global.tail).toBe(TAIL);
    setTail(NEGATIVE);
    expect(playerState().global.tail).toBe(DEFAULT_TAIL_SECONDS);
    await flushAsync();
    expect(mock.store[GLOBAL_SETTINGS_KEY]).toMatchObject({ tail: DEFAULT_TAIL_SECONDS });
  });

  it("clamps speeds into the allowed range", () => {
    setConstSpeed(TOO_FAST);
    setSpeedStart(TOO_SLOW);
    setSpeedTarget(TOO_FAST);
    expect(playerState().settings.constSpeed).toBe(SPEED_MAX);
    expect(playerState().settings.speedStart).toBe(SPEED_MIN);
    expect(playerState().settings.speedTarget).toBe(SPEED_MAX);
  });

  it("falls back to the defaults for speeds that are not numbers", () => {
    setConstSpeed(Number.NaN);
    setSpeedStart(Number.NaN);
    setSpeedTarget(Number.NaN);
    setSpeedStep(Number.NaN);
    expect(playerState().settings.constSpeed).toBe(DEFAULT_CONST_SPEED);
    expect(playerState().settings.speedStart).toBe(DEFAULT_SPEED_START);
    expect(playerState().settings.speedTarget).toBe(DEFAULT_SPEED_TARGET);
    expect(playerState().settings.speedStep).toBe(DEFAULT_SPEED_STEP);
  });

  it("refuses a step that is not positive", () => {
    setSpeedStep(0);
    expect(playerState().settings.speedStep).toBe(DEFAULT_SPEED_STEP);
  });

  it("switches between the speed modes", () => {
    setSpeedMode("fixed");
    expect(playerState().settings).toMatchObject({ constEnabled: true, speedEnabled: false });
    setSpeedMode("ramp");
    expect(playerState().settings).toMatchObject({ constEnabled: false, speedEnabled: true });
    setSpeedMode("off");
    expect(playerState().settings).toMatchObject({ constEnabled: false, speedEnabled: false });
  });

  it("applies a new fixed speed to the video while the loop runs", () => {
    updateSettings({ enabled: true, constEnabled: true });
    runtime.video = { playbackRate: NEUTRAL_SPEED } as HTMLVideoElement;
    setConstSpeed(MID_SPEED);
    expect(runtime.video.playbackRate).toBe(MID_SPEED);
  });

  it("flips the loop with toggleEnabled", () => {
    toggleEnabled();
    expect(playerState().settings.enabled).toBe(true);
    toggleEnabled();
    expect(playerState().settings.enabled).toBe(false);
  });
});

describe("tags", () => {
  let mock: ChromeMock;

  beforeEach(() => {
    mock = installChromeMock({
      [SAVED_LIST_KEY]: [{ ...savedEntry(VIDEO_ID), tags: [] }],
    });
    setPlayerState({ videoId: VIDEO_ID, settings: defaultVideoSettings(), tags: [] });
  });

  afterEach(() => {
    setPlayerState({ videoId: null, tags: [] });
    uninstallChromeMock();
  });

  it("adds a trimmed tag to the registry and to the open video", async () => {
    await addTagTo(VIDEO_ID, [], NEW_TAG);
    expect(playerState().tags.map((tag) => tag.name)).toEqual([CLEAN_TAG]);
    expect(playerState().settings.tags).toEqual([CLEAN_TAG]);
    expect(mock.store[TAGS_KEY]).toEqual(playerState().tags);
  });

  it("ignores an empty tag", async () => {
    await addTagTo(VIDEO_ID, [], "   ");
    expect(playerState().tags).toEqual([]);
  });

  it("renames a tag in the registry and on the open video", async () => {
    await addTagTo(VIDEO_ID, [], CLEAN_TAG);
    await renameTag(CLEAN_TAG, RENAMED_TAG);
    expect(playerState().tags.map((tag) => tag.name)).toEqual([RENAMED_TAG]);
    expect(playerState().settings.tags).toEqual([RENAMED_TAG]);
  });

  it("drops a tag from the registry once no video uses it", async () => {
    await addTagTo(VIDEO_ID, [], CLEAN_TAG);
    await removeTagFrom(VIDEO_ID, [CLEAN_TAG], CLEAN_TAG);
    expect(playerState().settings.tags).toEqual([]);
    expect(playerState().tags).toEqual([]);
  });
});

describe("loading", () => {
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

  it("loads the global settings and the tag registry", async () => {
    await loadGlobal();
    expect(playerState().global.tail).toBe(TAIL);
    expect(playerState().tags.map((tag) => tag.name)).toEqual([CLEAN_TAG]);
  });

  it("applies a saved entry of the open video in place, keeping its fragments", async () => {
    setPlayerState({
      videoId: VIDEO_ID,
      settings: { ...defaultVideoSettings(), fragments: [NOTED] },
    });
    const applied = await loadEntry({ ...savedEntry(VIDEO_ID), start: 3, end: 4, fragments: [] });
    expect(applied).toBe(true);
    expect(playerState().settings).toMatchObject({ start: 3, end: 4 });
    expect(playerState().settings.fragments).toEqual([NOTED]);
  });
});
