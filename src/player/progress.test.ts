import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { startProgress } from "./progress";
import { playerState, setPlayerState } from "./store";

const A_WHILE_MS = 20_000;

const shown = (): number => playerState().progress ?? Number.NaN;

describe("startProgress", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setPlayerState({ beatTask: { kind: "working", stage: "listening", fraction: 0.3 } });
    startProgress();
  });

  afterEach(() => {
    setPlayerState({ beatTask: { kind: "idle" }, progress: null });
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it("walks calmly from nothing to what is really done", () => {
    expect(shown()).toBe(0);
    vi.advanceTimersByTime(A_WHILE_MS);
    expect(shown()).toBeGreaterThan(0.25);
    expect(shown()).toBeLessThan(0.55);
  });

  it("stands where it was once the work is over", () => {
    vi.advanceTimersByTime(A_WHILE_MS);
    const last = shown();
    setPlayerState({ beatTask: { kind: "failed", reason: "stalled" } });
    vi.advanceTimersByTime(A_WHILE_MS);
    expect(shown()).toBe(last);
    expect(vi.getTimerCount()).toBe(0);
  });
});
