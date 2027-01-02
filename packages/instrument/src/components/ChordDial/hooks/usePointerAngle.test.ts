import { describe, expect, it } from "vitest";

import { act, renderHook } from "@testing-library/react";

import { usePointerAngle } from "./usePointerAngle";

const FULL_TURN = 360;

describe("usePointerAngle", () => {
  it("starts where it is pointed", () => {
    const { result } = renderHook(() => usePointerAngle(60));

    expect(result.current).toBe(60);
  });

  it("follows the target it is given", () => {
    const { result, rerender } = renderHook(({ angle }) => usePointerAngle(angle), {
      initialProps: { angle: 0 },
    });

    act(() => {
      rerender({ angle: 120 });
    });

    expect(result.current).toBe(120);
  });

  it("crosses the top instead of travelling the long way round", () => {
    const { result, rerender } = renderHook(({ angle }) => usePointerAngle(angle), {
      initialProps: { angle: 330 },
    });

    act(() => {
      rerender({ angle: 0 });
    });

    expect(result.current).toBe(FULL_TURN);
  });

  it("never turns more than half a circle in one move", () => {
    const { result, rerender } = renderHook(({ angle }) => usePointerAngle(angle), {
      initialProps: { angle: 0 },
    });
    const before = result.current;

    act(() => {
      rerender({ angle: 300 });
    });

    expect(Math.abs(result.current - before)).toBeLessThanOrEqual(FULL_TURN / 2);
  });
});
