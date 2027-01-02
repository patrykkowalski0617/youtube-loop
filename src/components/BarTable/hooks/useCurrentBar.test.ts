// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { type ChordBar } from "@/core";
import { fakeVideo, type FakeVideoState } from "@/testing/fakeVideo";

import { useCurrentBar } from "./useCurrentBar";

const BAR_SECONDS = 2;
const bars: ChordBar[] = [0, 1, 2, 3].map((index) => ({
  index,
  start: index * BAR_SECONDS,
  chords: [],
  held: false,
}));

const placeVideo = (state: FakeVideoState): HTMLVideoElement => {
  document.body.innerHTML = '<div id="movie_player"><video></video></div>';
  const video = document.querySelector("video");
  if (!video) throw new Error("no video");
  for (const [name, value] of Object.entries(fakeVideo(state)))
    Object.defineProperty(video, name, { configurable: true, writable: true, value });
  return video;
};

const follow = (shown = true) => renderHook(() => useCurrentBar(bars, shown)).result;

describe("useCurrentBar", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    document.body.replaceChildren();
    vi.useRealTimers();
  });

  it("turns to the next bar on time, at the speed of the video", () => {
    const video = placeVideo({ paused: false, currentTime: 1, playbackRate: 2 });
    const current = follow();
    expect(current.current).toBe(0);

    act(() => {
      video.currentTime = BAR_SECONDS;
      vi.advanceTimersByTime(499);
    });
    expect(current.current).toBe(0);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(current.current).toBe(1);
  });

  it("follows a jump in a paused video without waiting for anything", () => {
    const video = placeVideo({ currentTime: 0 });
    const current = follow();
    act(() => {
      video.currentTime = 5;
      video.dispatchEvent(new Event("seeked"));
    });
    expect(current.current).toBe(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stops waiting for the next bar when the table goes away", () => {
    placeVideo({ paused: false, currentTime: 1 });
    const { unmount } = renderHook(() => useCurrentBar(bars, true));
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("does not follow while the table is hidden", () => {
    placeVideo({ paused: false, currentTime: 3 });
    expect(follow(false).current).toBe(-1);
    expect(vi.getTimerCount()).toBe(0);
  });
});
