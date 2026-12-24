import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MS_PER_SECOND } from "../core";

import {
  cancelRemoval,
  clearPendingRemovals,
  isPendingRemoval,
  scheduleRemoval,
  secondsLeft,
  UNDO_SECONDS,
  watchRemovals,
} from "./savedRemovals";

const VIDEO_ID = "video";
const OTHER_ID = "other";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  clearPendingRemovals();
  vi.useRealTimers();
});

describe("pending removals", () => {
  it("counts down once a second and removes at zero", () => {
    const expired = vi.fn();
    scheduleRemoval(VIDEO_ID, expired);
    expect(secondsLeft(VIDEO_ID)).toBe(UNDO_SECONDS);
    vi.advanceTimersByTime(MS_PER_SECOND);
    expect(secondsLeft(VIDEO_ID)).toBe(UNDO_SECONDS - 1);
    vi.advanceTimersByTime((UNDO_SECONDS - 1) * MS_PER_SECOND);
    expect(expired).toHaveBeenCalledExactlyOnceWith(VIDEO_ID);
    expect(isPendingRemoval(VIDEO_ID)).toBe(false);
  });

  it("does not restart a countdown already running", () => {
    scheduleRemoval(VIDEO_ID, vi.fn());
    vi.advanceTimersByTime(MS_PER_SECOND);
    scheduleRemoval(VIDEO_ID, vi.fn());
    expect(secondsLeft(VIDEO_ID)).toBe(UNDO_SECONDS - 1);
  });

  it("cancels one removal and leaves the others running", () => {
    const expired = vi.fn();
    scheduleRemoval(VIDEO_ID, expired);
    scheduleRemoval(OTHER_ID, expired);
    cancelRemoval(VIDEO_ID);
    vi.advanceTimersByTime(UNDO_SECONDS * MS_PER_SECOND);
    expect(expired).toHaveBeenCalledExactlyOnceWith(OTHER_ID);
  });

  it("clears every pending removal without removing anything", () => {
    const expired = vi.fn();
    scheduleRemoval(VIDEO_ID, expired);
    scheduleRemoval(OTHER_ID, expired);
    clearPendingRemovals();
    vi.advanceTimersByTime(UNDO_SECONDS * MS_PER_SECOND);
    expect(expired).not.toHaveBeenCalled();
    expect(isPendingRemoval(VIDEO_ID)).toBe(false);
  });

  it("tells watchers about each tick", () => {
    const watcher = vi.fn();
    const stop = watchRemovals(watcher);
    scheduleRemoval(VIDEO_ID, vi.fn());
    vi.advanceTimersByTime(MS_PER_SECOND);
    stop();
    expect(watcher).toHaveBeenCalledTimes(2);
  });
});
