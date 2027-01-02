import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { defaultVideoSettings, emptyStats, type SavedEntry } from "../core";
import { SAVED_LIST_KEY, videoSettingsKey, videoStatsKey } from "../storage";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { NEUTRAL_SPEED, runtime } from "./runtime";
import { loadEntry, loadEntryFragment, removeSaved } from "./savedActions";
import { playerState, setPlayerState } from "./store";

const VIDEO_ID = "video";
const OTHER_VIDEO_ID = "other-video";
const FRAGMENT = { id: "f1", start: 1, end: 2, comment: "" };
const PLAYED_SECONDS = 30;
const NOTED = { id: "f2", start: 12.5, end: 18, comment: "bend" };
const SEEK_FROM = 40;

const savedEntry = (videoId: string): SavedEntry => ({
  ...defaultVideoSettings(),
  videoId,
  title: "A song",
  savedAt: 1,
  fragments: [FRAGMENT, NOTED],
});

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

describe("a saved entry", () => {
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
