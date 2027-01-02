// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { loadWholeAudio } from "./beatListening";

const DURATION = 100;
const POLL_MS = 700;

interface Listened {
  video: HTMLVideoElement;
  load: (seconds: number) => void;
  pause: () => void;
}

function listened(): Listened {
  let loaded = 0;
  const video = document.createElement("video");
  let paused = false;
  Object.defineProperties(video, {
    duration: { value: DURATION },
    paused: { get: () => paused },
    buffered: { get: () => ({ length: 1, start: () => 0, end: () => loaded }) },
  });
  video.play = vi.fn(() => {
    paused = false;
    return Promise.resolve();
  });
  const pause = vi.fn(() => {
    paused = true;
  });
  video.pause = pause;
  return {
    video,
    pause,
    load: (seconds) => {
      loaded = seconds;
    },
  };
}

describe("loadWholeAudio", () => {
  let wanted = true;
  let heard: number[];
  const listen = (video: HTMLVideoElement, signal = new AbortController().signal) =>
    loadWholeAudio(
      video,
      (fraction) => heard.push(fraction),
      () => wanted,
      signal,
    );

  beforeEach(() => {
    vi.useFakeTimers();
    wanted = true;
    heard = [];
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  it("reports progress and ends when the whole song is loaded", async () => {
    const { video, load } = listened();
    const done = listen(video);
    load(50);
    await vi.advanceTimersByTimeAsync(POLL_MS);
    expect(video.currentTime).toBeCloseTo(49.5);
    load(DURATION);
    await vi.advanceTimersByTimeAsync(POLL_MS);
    await done;
    expect(heard).toEqual([0.5, 1]);
    expect(video.paused).toBe(true);
  });

  it("plays fast and muted when nothing loads, then puts sound and speed back", async () => {
    const { video, load } = listened();
    video.playbackRate = 0.75;
    const done = listen(video);
    await vi.advanceTimersByTimeAsync(9 * POLL_MS);
    expect(video.muted).toBe(true);
    expect(video.playbackRate).toBeGreaterThan(1);
    load(DURATION);
    await vi.advanceTimersByTimeAsync(POLL_MS);
    await done;
    expect(video.muted).toBe(false);
    expect(video.playbackRate).toBe(0.75);
  });

  it("gives up when nothing loads for long", async () => {
    const outcome = expect(listen(listened().video)).rejects.toThrow("stalled");
    await vi.advanceTimersByTimeAsync(30_000);
    await outcome;
  });

  it("leaves the video alone once it is no longer wanted", async () => {
    const { video, pause } = listened();
    const outcome = expect(listen(video)).rejects.toThrow("abandoned");
    wanted = false;
    await vi.advanceTimersByTimeAsync(POLL_MS);
    await outcome;
    expect(pause).not.toHaveBeenCalled();
  });

  it("waits for an ad to end", async () => {
    document.body.innerHTML = '<div id="movie_player" class="ad-showing"></div>';
    const { video, load } = listened();
    const done = listen(video);
    load(DURATION);
    await vi.advanceTimersByTimeAsync(60 * POLL_MS);
    expect(heard).toEqual([]);
    document.body.innerHTML = "";
    await vi.advanceTimersByTimeAsync(POLL_MS);
    await done;
    expect(heard).toEqual([1]);
  });
});
