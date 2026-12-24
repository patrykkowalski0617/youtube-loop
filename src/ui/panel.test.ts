// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  attachVideo,
  loadForVideo,
  loadGlobal,
  playerState,
  runtime,
  updateSettings,
} from "../player";
import { SAVED_LIST_KEY } from "../storage";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { byId, inputById } from "./dom";
import { mountPanel, unmountPanel } from "./panel";
import { ids } from "./panelTemplate";

const VIDEO_ID = "test-video";
const START = 10;
const END = 20;
const DURATION = 60;
const TAIL_MS = 1000;

const calls = { play: 0, pause: 0 };

function mountVideo(): HTMLVideoElement {
  calls.play = 0;
  calls.pause = 0;
  const player = document.createElement("div");
  player.id = "movie_player";
  const video = document.createElement("video");
  video.className = "html5-main-video";
  Object.defineProperty(video, "duration", { value: DURATION, configurable: true });
  let paused = true;
  Object.defineProperty(video, "paused", { get: () => paused, configurable: true });
  video.play = () => {
    paused = false;
    calls.play += 1;
    return Promise.resolve();
  };
  video.pause = () => {
    paused = true;
    calls.pause += 1;
  };
  player.appendChild(video);
  document.body.appendChild(player);
  return video;
}

describe("panel", () => {
  let video: HTMLVideoElement;
  let panel: HTMLElement;

  beforeEach(async () => {
    vi.useFakeTimers();
    document.body.innerHTML = "";
    video = mountVideo();
    attachVideo();
    await loadGlobal();
    await loadForVideo(VIDEO_ID);
    const mounted = mountPanel();
    if (!mounted) throw new Error("panel did not mount");
    panel = mounted;
  });

  afterEach(() => {
    unmountPanel();
    vi.useRealTimers();
  });

  it("captures start and end from the video and enables the loop", () => {
    video.currentTime = START;
    byId(panel, ids.setStart).click();
    video.currentTime = END;
    byId(panel, ids.setEnd).click();
    expect(playerState().settings).toMatchObject({ start: START, end: END });
    expect(inputById(panel, ids.start).value).toBe("0:10.00");
    expect(inputById(panel, ids.end).value).toBe("0:20.00");

    byId(panel, ids.enable).click();
    expect(playerState().settings.enabled).toBe(true);
    expect(byId(panel, ids.enable).getAttribute("aria-pressed")).toBe("true");
  });

  it("pauses for the gap at the end of the segment, then restarts from the start", () => {
    updateSettings({ start: START });
    updateSettings({ end: END });
    updateSettings({ enabled: true });
    video.currentTime = END;
    video.dispatchEvent(new Event("timeupdate"));
    expect(calls.pause).toBe(1);
    expect(runtime.inTail).toBe(true);
    expect(playerState().stats.seconds).toBe(END - START);

    vi.advanceTimersByTime(TAIL_MS);
    expect(runtime.inTail).toBe(false);
    expect(video.currentTime).toBe(START);
    expect(calls.play).toBe(1);
  });

  it("saves the marked range as a fragment", () => {
    video.currentTime = START;
    byId(panel, ids.setStart).click();
    video.currentTime = END;
    byId(panel, ids.setEnd).click();
    byId(panel, ids.fragAdd).click();
    expect(playerState().settings.fragments).toEqual([
      expect.objectContaining({ start: START, end: END, comment: "" }),
    ]);
  });

  it("saves the video without a fragment when no range is marked", async () => {
    const mock = installChromeMock({ [SAVED_LIST_KEY]: [] });
    try {
      byId(panel, ids.fragAdd).click();
      expect(playerState().settings.fragments).toEqual([]);
      await vi.waitFor(() => {
        expect(mock.store[SAVED_LIST_KEY]).toEqual([
          expect.objectContaining({ videoId: VIDEO_ID, fragments: [] }),
        ]);
      });
    } finally {
      uninstallChromeMock();
    }
  });

  it("plays and pauses with one button that swaps its icon and label", () => {
    const play = byId(panel, ids.play);
    expect(play.getAttribute("aria-label")).toBe("Play");
    play.click();
    video.dispatchEvent(new Event("play"));
    expect(calls.play).toBe(1);
    expect(play.getAttribute("aria-label")).toBe("Pause");
    play.click();
    video.dispatchEvent(new Event("pause"));
    expect(calls.pause).toBe(1);
    expect(play.getAttribute("aria-label")).toBe("Play");
  });

  it("keeps undo and redo in the header", () => {
    expect(panel.querySelector(".ytloop-head #ytloop-undo")).not.toBeNull();
    expect(panel.querySelector(".ytloop-aside #ytloop-undo")).toBeNull();
  });

  it("puts the selection dock below the fragment list so the rows never move", () => {
    const list = byId(panel, ids.fragList);
    expect(list.nextElementSibling?.id).toBe(ids.fragDock);
  });
});
