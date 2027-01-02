// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { type BoardSlot } from "@/core";

import { useBoardSlots } from "./useBoardSlots";

interface Props {
  active: string | null;
  upcoming: BoardSlot;
}

const mount = (initialProps: Props) =>
  renderHook(({ active, upcoming }: Props) => useBoardSlots(active, upcoming), { initialProps });

const rest = (): void => {
  act(() => {
    vi.runAllTimers();
  });
};

describe("useBoardSlots", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("draws the expected point behind the shown one, once the page is at rest", () => {
    const { result } = mount({ active: "a", upcoming: "b" });
    expect(result.current).toEqual({ ids: ["a", undefined], front: 0 });
    rest();
    expect(result.current).toEqual({ ids: ["a", "b"], front: 0 });
  });

  it("only turns the boards round when that point is reached", () => {
    const { result, rerender } = mount({ active: "a", upcoming: "b" });
    rest();
    rerender({ active: "b", upcoming: "c" });
    expect(result.current).toEqual({ ids: ["a", "b"], front: 1 });
  });

  it("shows a point nobody expected on the board in front, in the same pass", () => {
    const { result, rerender } = mount({ active: "a", upcoming: "b" });
    rest();
    rerender({ active: "x", upcoming: "b" });
    expect(result.current).toEqual({ ids: ["x", "b"], front: 0 });
  });

  it("waits for an idle moment, and gives it up when it goes away", () => {
    const idle = vi.fn(() => 7);
    const giveUp = vi.fn();
    vi.stubGlobal("requestIdleCallback", idle);
    vi.stubGlobal("cancelIdleCallback", giveUp);
    const { result, unmount } = mount({ active: "a", upcoming: "b" });
    rest();
    expect(idle).toHaveBeenCalledOnce();
    expect(result.current.ids).toEqual(["a", undefined]);
    unmount();
    expect(giveUp).toHaveBeenCalledWith(7);
  });

  it("prepares nothing once it is gone", () => {
    mount({ active: "a", upcoming: "b" }).unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
