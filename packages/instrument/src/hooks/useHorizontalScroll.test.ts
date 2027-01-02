import { beforeEach, describe, expect, it } from "vitest";

import { renderHook } from "@testing-library/react";

import { useHorizontalScroll } from "./useHorizontalScroll";

let track: HTMLDivElement;

const sizeTrack = (scrollWidth: number, clientWidth: number) => {
  Object.defineProperty(track, "scrollWidth", {
    value: scrollWidth,
    configurable: true,
  });
  Object.defineProperty(track, "clientWidth", {
    value: clientWidth,
    configurable: true,
  });
};

const mount = () =>
  renderHook(() => {
    useHorizontalScroll({ current: track });
  });

const wheel = (init: WheelEventInit) => {
  const event = new WheelEvent("wheel", { cancelable: true, ...init });
  track.dispatchEvent(event);
  return event;
};

beforeEach(() => {
  track = document.createElement("div");
  track.scrollLeft = 0;
  sizeTrack(1000, 300);
});

describe("useHorizontalScroll", () => {
  it("turns a plain mouse wheel into scrolling along the track", () => {
    mount();

    wheel({ deltaY: 120 });

    expect(track.scrollLeft).toBe(120);
  });

  it("scrolls back when the wheel turns the other way", () => {
    track.scrollLeft = 200;
    mount();

    wheel({ deltaY: -50 });

    expect(track.scrollLeft).toBe(150);
  });

  it("claims the wheel only when it acts on it", () => {
    mount();

    expect(wheel({ deltaY: 120 }).defaultPrevented).toBe(true);
  });

  it("leaves the page to scroll when the track has nothing hidden", () => {
    sizeTrack(300, 300);
    mount();

    const event = wheel({ deltaY: 120 });

    expect(track.scrollLeft).toBe(0);
    expect(event.defaultPrevented).toBe(false);
  });

  it("keeps out of the way of a trackpad already swiping sideways", () => {
    mount();

    const event = wheel({ deltaX: -40, deltaY: 5 });

    expect(track.scrollLeft).toBe(0);
    expect(event.defaultPrevented).toBe(false);
  });

  it("keeps out of the way of shift-wheel, which the browser already turns sideways", () => {
    mount();

    const event = wheel({ deltaY: 120, shiftKey: true });

    expect(track.scrollLeft).toBe(0);
    expect(event.defaultPrevented).toBe(false);
  });

  it("stops taking the wheel once it goes away", () => {
    const { unmount } = mount();

    unmount();
    wheel({ deltaY: 120 });

    expect(track.scrollLeft).toBe(0);
  });

  it("does nothing at all before there is a track to scroll", () => {
    expect(() =>
      renderHook(() => {
        useHorizontalScroll({ current: null });
      }),
    ).not.toThrow();
  });
});
