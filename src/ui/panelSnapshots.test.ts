// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultVideoSettings } from "../core";
import {
  attachVideo,
  loadForVideo,
  loadGlobal,
  runtime,
  setConstSpeed,
  setEnabled,
  setEnd,
  setSpeedMode,
  setStart,
} from "../player";
import { videoSettingsKey } from "../storage";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { normalizedTree } from "../testing/domTree";

import { clearSelection, setHovered, toggleSelected } from "./fragmentState";
import { mountPanel, unmountPanel } from "./panel";
import { setPanelVisible } from "./panelVisibility";

const VIDEO_ID = "snapshot-video";
const DURATION = 240;
const FIRST = { id: "first", start: 12, end: 20, comment: "" };
const SECOND = { id: "second", start: 64.5, end: 80.25, comment: "verse two" };
const FIXED_SPEED = 0.75;

const golden = (name: string): string => `../testing/golden/${name}.tree`;

function mountVideo(): HTMLVideoElement {
  document.body.innerHTML = '<div id="movie_player"><video class="html5-main-video"></video></div>';
  const video = document.querySelector("video");
  if (!video) throw new Error("no video");
  let paused = true;
  Object.defineProperty(video, "duration", { value: DURATION, configurable: true });
  Object.defineProperty(video, "paused", { get: () => paused, configurable: true });
  video.play = () => {
    paused = false;
    video.dispatchEvent(new Event("play"));
    return Promise.resolve();
  };
  video.pause = () => {
    paused = true;
    video.dispatchEvent(new Event("pause"));
  };
  return video;
}

function panelTree(): string {
  const panel = mountPanel();
  if (!panel) throw new Error("panel did not mount");
  return normalizedTree(panel);
}

function markRange(range: { start: number; end: number }): void {
  setStart(range.start);
  setEnd(range.end);
}

let mock: ChromeMock;

describe("panel snapshots", () => {
  beforeEach(async () => {
    mock = installChromeMock();
    mountVideo();
    attachVideo();
    await loadGlobal();
    await loadForVideo(VIDEO_ID);
    mountPanel();
    setPanelVisible(true);
  });

  afterEach(() => {
    clearSelection();
    setHovered(null);
    unmountPanel();
    runtime.video = null;
    uninstallChromeMock();
  });

  it("idle, nothing marked", async () => {
    await expect(panelTree()).toMatchFileSnapshot(golden("panelIdle"));
  });

  it("range marked, loop on, playing", async () => {
    markRange(FIRST);
    setEnabled(true);
    await runtime.video?.play();
    await expect(panelTree()).toMatchFileSnapshot(golden("panelLooping"));
  });

  it("fixed speed", async () => {
    setSpeedMode("fixed");
    setConstSpeed(FIXED_SPEED);
    await expect(panelTree()).toMatchFileSnapshot(golden("panelFixedSpeed"));
  });

  it("ramp speed", async () => {
    setSpeedMode("ramp");
    await expect(panelTree()).toMatchFileSnapshot(golden("panelRampSpeed"));
  });

  it("two fragments, one selected, one hovered", async () => {
    mock.store[videoSettingsKey(VIDEO_ID)] = {
      ...defaultVideoSettings(),
      start: SECOND.start,
      end: SECOND.end,
      fragments: [FIRST, SECOND],
    };
    await loadForVideo(VIDEO_ID);
    toggleSelected(FIRST.id);
    setHovered(SECOND.id);
    await expect(panelTree()).toMatchFileSnapshot(golden("panelFragments"));
  });

  it("hidden", async () => {
    setPanelVisible(false);
    await expect(panelTree()).toMatchFileSnapshot(golden("panelHidden"));
  });
});
