// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { placeNode } from "@/testing/layout";

import { useStripPosition } from "./useStripPosition";

const TWO_LOOKS_MS = 1100;

describe("useStripPosition", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    document.body.replaceChildren();
    vi.useRealTimers();
  });

  it("lies over the progress bar and follows it when it moves", () => {
    document.body.innerHTML = '<div id="player"><div class="ytp-progress-bar"></div></div>';
    const [player, bar] = document.querySelectorAll("div");
    if (!player || !bar) throw new Error("no player");
    placeNode(player, { left: 100, bottom: 500 });
    placeNode(bar, { left: 112, top: 460, width: 600 });
    const strip = document.createElement("div");
    const { unmount } = renderHook(() => {
      useStripPosition(strip, player);
    });
    expect(strip.style.cssText).toBe("left: 12px; width: 600px; bottom: 40px;");

    placeNode(bar, { left: 112, top: 460, width: 900 });
    vi.advanceTimersByTime(TWO_LOOKS_MS);
    expect(strip.style.width).toBe("900px");

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
