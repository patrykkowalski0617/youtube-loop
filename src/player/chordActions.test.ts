// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { defaultVideoSettings, type FretboardState } from "../core";

import { findMusic, stopSearch } from "./chordActions";
import { runtime } from "./runtime";
import { playerState, setPlayerState } from "./store";

const DURATION = 100;
const PLACE = 42;

const placed = (): FretboardState => {
  throw new Error("nothing was heard");
};

describe("a stopped search", () => {
  beforeEach(() => {
    const video = document.createElement("video");
    Object.defineProperty(video, "duration", { value: DURATION });
    video.pause = vi.fn();
    video.currentTime = PLACE;
    runtime.video = video;
    setPlayerState({
      videoId: "video",
      duration: DURATION,
      settings: defaultVideoSettings(),
      beatTask: { kind: "idle" },
    });
  });

  afterEach(() => {
    runtime.video = null;
    setPlayerState({ videoId: null, duration: null, beatTask: { kind: "idle" } });
  });

  it("gives the video back at once, where it was", async () => {
    const search = findMusic(placed);
    expect(runtime.listening).toBe(true);
    expect(runtime.video?.currentTime).toBe(0);
    stopSearch();
    await search;
    expect(runtime.listening).toBe(false);
    expect(runtime.video?.currentTime).toBe(PLACE);
    expect(playerState().beatTask.kind).toBe("stopped");
  });

  it("can be started again", async () => {
    const first = findMusic(placed);
    stopSearch();
    await first;
    const second = findMusic(placed);
    expect(playerState().beatTask.kind).toBe("working");
    stopSearch();
    await second;
    expect(playerState().beatTask.kind).toBe("stopped");
  });
});
