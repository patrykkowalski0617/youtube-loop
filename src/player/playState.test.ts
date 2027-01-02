import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { playFakeVideo } from "../testing/fakeVideo";

import { requestPlayState } from "./playState";
import { runtime } from "./runtime";

const ENFORCE_WINDOW_MS = 240;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  runtime.video = null;
  runtime.desiredPlayState = null;
});

describe("requestPlayState", () => {
  it("pauses the video again when something restarts it right after a stop", () => {
    const video = playFakeVideo({ paused: false });
    requestPlayState("pause");
    video.paused = false;
    vi.advanceTimersByTime(ENFORCE_WINDOW_MS / 2);
    expect(video.paused).toBe(true);
  });

  it("plays the video again when something stops it right after a start", () => {
    const video = playFakeVideo({ paused: true });
    requestPlayState("play");
    video.paused = true;
    vi.advanceTimersByTime(ENFORCE_WINDOW_MS / 2);
    expect(video.paused).toBe(false);
  });

  it("lets go of the requested state once the enforcement window is over", () => {
    const video = playFakeVideo({ paused: false });
    requestPlayState("pause");
    vi.advanceTimersByTime(ENFORCE_WINDOW_MS);
    expect(runtime.desiredPlayState).toBeNull();
    video.paused = false;
    vi.advanceTimersByTime(ENFORCE_WINDOW_MS);
    expect(video.paused).toBe(false);
  });
});
