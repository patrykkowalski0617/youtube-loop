// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { type BeatTask } from "@/player";

import { useTapeRun } from "./useTapeRun";

const WORKING: BeatTask = { kind: "working", stage: "recognizing", fraction: 0.9 };
const IDLE: BeatTask = { kind: "idle" };
const FAILED: BeatTask = { kind: "failed", reason: "stalled" };

const follow = (first: BeatTask) =>
  renderHook(({ task }: { task: BeatTask }) => useTapeRun(task), {
    initialProps: { task: first },
  });

describe("useTapeRun", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("winds the tape to its end and stops before the chords appear", () => {
    const { result, rerender } = follow(WORKING);
    expect(result.current).toMatchObject({ fraction: 0.9, phase: "running" });
    rerender({ task: IDLE });
    expect(result.current).toMatchObject({ fraction: 1, phase: "stopping" });
    act(() => {
      vi.advanceTimersToNextTimer();
    });
    expect(result.current).toMatchObject({ fraction: 1, phase: "leaving" });
    act(() => {
      vi.advanceTimersToNextTimer();
    });
    expect(result.current).toBeNull();
  });

  it("slides away where it stood when the search fails", () => {
    const { result, rerender } = follow(WORKING);
    rerender({ task: FAILED });
    expect(result.current).toMatchObject({ fraction: 0.9, phase: "leaving" });
    act(() => {
      vi.advanceTimersToNextTimer();
    });
    expect(result.current).toBeNull();
  });

  it("shows no tape when nothing was searched", () => {
    expect(follow(IDLE).result.current).toBeNull();
  });
});
