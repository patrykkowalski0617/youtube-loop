// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { sizeNode } from "@/testing/layout";
import { type ResizeWatch, stubResizeObserver } from "@/testing/resizeObserver";

import { useTaskbarClearance } from "./useTaskbarClearance";

const clearance = (): string =>
  document.documentElement.style.getPropertyValue("--taskbar-clearance");

let observer: ResizeWatch;

describe("useTaskbarClearance", () => {
  beforeEach(() => {
    observer = stubResizeObserver();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("tells the page how much room the bar takes, as long as it is there", () => {
    const bar = document.createElement("div");
    const ref = { current: bar };
    const { unmount } = renderHook(() => {
      useTaskbarClearance(ref);
    });
    sizeNode(bar, { height: 40 });
    observer.resize();
    expect(clearance()).toBe("56px");
    unmount();
    expect(clearance()).toBe("");
    expect(observer.watched.size).toBe(0);
  });
});
