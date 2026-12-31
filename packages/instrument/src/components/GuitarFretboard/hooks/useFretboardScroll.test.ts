import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useFretboardScroll } from "./useFretboardScroll";

const makeContainer = () => {
  const el = document.createElement("div");
  const scrollTo = vi.fn();
  el.scrollTo = scrollTo as unknown as typeof el.scrollTo;
  return { el, scrollTo };
};

describe("useFretboardScroll()", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("should scroll to the start when the range begins at the nut", () => {
    const { el, scrollTo } = makeContainer();
    renderHook(() => useFretboardScroll({ current: el }, { start: 0, end: 5 }));
    vi.runAllTimers();
    expect(scrollTo).toHaveBeenCalledWith({ left: 0 });
  });

  it("should do nothing when the target fret cells are absent", () => {
    const { el, scrollTo } = makeContainer();
    renderHook(() =>
      useFretboardScroll({ current: el }, { start: 5, end: 10 }),
    );
    vi.runAllTimers();
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
