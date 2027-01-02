// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { useWindowFlash } from "./useWindowFlash";

describe("useWindowFlash", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  const mount = (flashes: number) => {
    const panel = document.createElement("div");
    const ref = { current: panel };
    const hook = renderHook(
      (props: { flashes: number }) => {
        useWindowFlash(ref, props.flashes);
      },
      { initialProps: { flashes } },
    );
    return { panel, ...hook };
  };

  it("does not flash for what was counted before it was opened", () => {
    expect(mount(3).panel.className).toBe("");
  });

  it("flashes once for every new count", () => {
    const { panel, rerender } = mount(0);
    rerender({ flashes: 1 });
    expect(panel.className).toBe("ytloop-flash");
    vi.runAllTimers();
    expect(panel.className).toBe("");
  });

  it("does not stay lit when it goes away", () => {
    const { panel, rerender, unmount } = mount(0);
    rerender({ flashes: 1 });
    unmount();
    expect(panel.className).toBe("");
    expect(vi.getTimerCount()).toBe(0);
  });
});
