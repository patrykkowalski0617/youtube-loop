// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { defaultGlobalSettings, patchWindows } from "@/core";
import { playerState, updateGlobal } from "@/player";
import { placeNode, sizeNode } from "@/testing/layout";

import { useDockArrangement } from "./useDockArrangement";

describe("useDockArrangement", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.assign(window, { innerWidth: 1024, innerHeight: 768 });
    sizeNode(document.documentElement, { width: 1024 });
  });

  afterEach(() => {
    cleanup();
    document.body.replaceChildren();
    updateGlobal(defaultGlobalSettings());
    vi.useRealTimers();
  });

  it("puts the window over its key whenever it is shown", () => {
    const key = document.createElement("button");
    key.dataset.task = "tempo";
    placeNode(key, { left: 500, top: 700, width: 40 });
    const node = document.createElement("div");
    sizeNode(node, { width: 200, height: 100 });
    document.body.append(key, node);
    updateGlobal({
      windows: patchWindows(playerState().global.windows, "tempo", { mode: "open", spot: null }),
    });
    const ref = { current: node };
    const left = (): string => node.style.getPropertyValue("--ytloop-dock-left");

    const { rerender } = renderHook(
      ({ shown }) => {
        useDockArrangement("tempo", ref, shown);
      },
      { initialProps: { shown: true } },
    );
    vi.runAllTimers();
    expect(left()).toBe("420px");

    placeNode(key, { left: 300, top: 700, width: 40 });
    rerender({ shown: false });
    rerender({ shown: true });
    vi.runAllTimers();
    expect(left()).toBe("220px");
  });
});
