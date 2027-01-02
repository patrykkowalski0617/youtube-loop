// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { act } from "@testing-library/react";

import { defaultVideoSettings } from "@/core";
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
} from "@/player";
import { videoSettingsKey } from "@/storage";
import { clearSelection, selectGroup, setHovered } from "@/store";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { normalizedTree } from "@/testing/domTree";
import {
  fragmentWindow,
  removeLoopControls,
  renderLoopControls,
  showLoopWindows,
} from "@/testing/loopControls";

const VIDEO_ID = "snapshot-video";
const DURATION = 240;
const FIRST = { id: "first", start: 12, end: 20, comment: "" };
const SECOND = { id: "second", start: 64.5, end: 80.25, comment: "verse two" };
const FIXED_SPEED = 0.75;

const golden = (name: string): string => `../../testing/golden/${name}.tree`;

function mountVideo(): void {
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
}

const fragmentWindowTree = (): string => {
  const taskbar = document.getElementById("ytloop-taskbar");
  const flyout = document.getElementById("ytloop-tempo-flyout");
  if (!taskbar || !flyout) throw new Error("no taskbar");
  return [fragmentWindow(), taskbar, flyout].map((surface) => normalizedTree(surface)).join("");
};

let mock: ChromeMock;

describe("panel snapshots", () => {
  beforeEach(async () => {
    mock = installChromeMock();
    mountVideo();
    attachVideo();
    await loadGlobal();
    await loadForVideo(VIDEO_ID);
    renderLoopControls();
    showLoopWindows(true);
  });

  afterEach(() => {
    act(() => {
      clearSelection();
      setHovered(null);
    });
    removeLoopControls();
    runtime.video = null;
    uninstallChromeMock();
  });

  it("idle, nothing marked", async () => {
    await expect(fragmentWindowTree()).toMatchFileSnapshot(golden("controlsIdle"));
  });

  it("range marked, loop on, playing", async () => {
    act(() => {
      setStart(FIRST.start);
      setEnd(FIRST.end);
      setEnabled(true);
    });
    await act(async () => {
      await runtime.video?.play();
    });
    await expect(fragmentWindowTree()).toMatchFileSnapshot(golden("controlsLooping"));
  });

  it("fixed speed", async () => {
    act(() => {
      setSpeedMode("fixed");
      setConstSpeed(FIXED_SPEED);
    });
    await expect(fragmentWindowTree()).toMatchFileSnapshot(golden("controlsFixedSpeed"));
  });

  it("ramp speed", async () => {
    act(() => {
      setSpeedMode("ramp");
    });
    await expect(fragmentWindowTree()).toMatchFileSnapshot(golden("controlsRampSpeed"));
  });

  it("two fragments selected as a group, one hovered", async () => {
    mock.store[videoSettingsKey(VIDEO_ID)] = {
      ...defaultVideoSettings(),
      start: FIRST.start,
      end: SECOND.end,
      fragments: [FIRST, SECOND],
    };
    await act(async () => {
      await loadForVideo(VIDEO_ID);
    });
    act(() => {
      selectGroup({ anchorId: FIRST.id, targetId: SECOND.id });
      setHovered(SECOND.id);
    });
    await expect(fragmentWindowTree()).toMatchFileSnapshot(golden("controlsFragments"));
  });

  it("hidden", async () => {
    showLoopWindows(false);
    await expect(fragmentWindowTree()).toMatchFileSnapshot(golden("controlsHidden"));
  });
});
