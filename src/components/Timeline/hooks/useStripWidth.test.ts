// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { sizeNode } from "@/testing/layout";
import { stubResizeObserver } from "@/testing/resizeObserver";

import { useStripWidth } from "./useStripWidth";

describe("useStripWidth", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("measures the strip at once and after every change", () => {
    const observer = stubResizeObserver();
    const strip = document.createElement("div");
    sizeNode(strip, { width: 600 });
    const { result, unmount } = renderHook(() => useStripWidth(strip));
    expect(result.current).toBe(600);

    sizeNode(strip, { width: 900 });
    act(observer.resize);
    expect(result.current).toBe(900);

    unmount();
    expect(observer.watched.size).toBe(0);
  });
});
