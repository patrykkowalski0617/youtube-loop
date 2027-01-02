// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { type ResizeWatch, stubResizeObserver } from "@/testing/resizeObserver";

import { useSettledPosition } from "./useSettledPosition";

let node: HTMLElement;
let observer: ResizeWatch;

describe("useSettledPosition", () => {
  beforeEach(() => {
    node = document.createElement("div");
    observer = stubResizeObserver();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  const mount = (visible: boolean) => {
    const settle = vi.fn();
    const ref = { current: node };
    const hook = renderHook(
      (props: { visible: boolean }) => {
        useSettledPosition(ref, props.visible, settle);
      },
      { initialProps: { visible } },
    );
    return { ...hook, settle };
  };

  it("settles the node when it is shown", () => {
    const { settle, rerender } = mount(false);
    expect(settle).not.toHaveBeenCalled();
    rerender({ visible: true });
    expect(settle).toHaveBeenCalledExactlyOnceWith(node);
  });

  it("settles it again when the window or the node changes size", () => {
    const { settle } = mount(false);
    window.dispatchEvent(new Event("resize"));
    observer.resize();
    expect(settle).toHaveBeenCalledTimes(2);
  });

  it("stops watching when it goes away", () => {
    const { settle, unmount } = mount(false);
    unmount();
    window.dispatchEvent(new Event("resize"));
    expect(settle).not.toHaveBeenCalled();
    expect(observer.watched.size).toBe(0);
  });
});
