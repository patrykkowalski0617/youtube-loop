// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { useTurning } from "./useTurning";

const LONG_MS = 3000;

describe("useTurning", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  const mount = (goal: number) => {
    const turn = { playbackRate: 0 };
    const reel = Object.assign(document.createElement("i"), { getAnimations: () => [turn] });
    const ref = { current: reel };
    const hook = renderHook(
      (props: { goal: number }) => {
        useTurning(ref, props.goal);
      },
      { initialProps: { goal } },
    );
    return { turn, ...hook };
  };

  it("gathers speed little by little and keeps it", () => {
    const { turn } = mount(1);
    vi.advanceTimersByTime(500);
    expect(turn.playbackRate).toBeGreaterThan(0);
    expect(turn.playbackRate).toBeLessThan(0.5);
    vi.advanceTimersByTime(LONG_MS);
    expect(turn.playbackRate).toBe(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("slows down from the speed it had reached", () => {
    const { turn, rerender } = mount(1);
    vi.advanceTimersByTime(750);
    const reached = turn.playbackRate;
    rerender({ goal: 0 });
    expect(turn.playbackRate).toBe(reached);
    vi.advanceTimersByTime(LONG_MS);
    expect(turn.playbackRate).toBe(0);
  });
});
