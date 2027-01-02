// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";

import { act, renderHook } from "@testing-library/react";

import { letGo } from "@/testing/pointer";

import { useDraggedRange } from "./useDraggedRange";

const RANGE = { start: 2, end: 6 };

const start = (isSaved: boolean) => {
  const save = vi.fn(() => isSaved);
  const hook = renderHook(({ pointId }) => useDraggedRange(pointId, save), {
    initialProps: { pointId: "a" },
  });
  act(() => {
    hook.result.current.drag(RANGE);
  });
  return { save, ...hook };
};

describe("useDraggedRange", () => {
  it("shows the range while it is dragged and saves it once on release", () => {
    const { save, result } = start(true);
    expect(result.current.draft).toEqual(RANGE);
    expect(save).not.toHaveBeenCalled();
    letGo(window);
    letGo(window);
    expect(save).toHaveBeenCalledExactlyOnceWith(RANGE);
    expect(result.current.draft).toBeNull();
  });

  it("keeps showing a range that was not saved", () => {
    const { result } = start(false);
    letGo(window);
    expect(result.current.draft).toEqual(RANGE);
  });

  it("belongs to the point it was dragged on", () => {
    const { result, rerender } = start(false);
    rerender({ pointId: "b" });
    expect(result.current.draft).toBeNull();
  });
});
