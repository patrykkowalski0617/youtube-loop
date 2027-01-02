import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { act, renderHook } from "@testing-library/react";

import { type MatchMediaStub, stubMatchMedia } from "#test/matchMedia";

import { useDevicePixelGrid } from "./useDevicePixelGrid";

let media: MatchMediaStub;

const setRatio = (ratio: number) =>
  Object.defineProperty(window, "devicePixelRatio", {
    value: ratio,
    configurable: true,
  });

const devicePixel = () => document.documentElement.style.getPropertyValue("--device-px");

const resolutionQuery = (ratio: number) => `(resolution: ${ratio}dppx)`;

beforeEach(() => {
  media = stubMatchMedia();
  setRatio(2);
  document.documentElement.style.removeProperty("--device-px");
});

afterEach(() => {
  media.restore();
});

describe("useDevicePixelGrid", () => {
  it("publishes one device pixel as a CSS length the styles can round to", () => {
    renderHook(() => {
      useDevicePixelGrid();
    });

    expect(devicePixel()).toBe("0.5px");
  });

  it("gives a plain screen a whole pixel", () => {
    setRatio(1);
    renderHook(() => {
      useDevicePixelGrid();
    });

    expect(devicePixel()).toBe("1px");
  });

  it("re-publishes when the window moves to a screen of another density", () => {
    renderHook(() => {
      useDevicePixelGrid();
    });

    setRatio(1);
    act(() => {
      media.set(resolutionQuery(2), true);
    });

    expect(devicePixel()).toBe("1px");
  });

  it("starts watching the density it just moved to, so it can move again", () => {
    renderHook(() => {
      useDevicePixelGrid();
    });

    setRatio(1);
    act(() => {
      media.set(resolutionQuery(2), true);
    });
    setRatio(4);
    act(() => {
      media.set(resolutionQuery(1), true);
    });

    expect(devicePixel()).toBe("0.25px");
  });

  it("watches only the density it is on, dropping the one it left", () => {
    renderHook(() => {
      useDevicePixelGrid();
    });

    setRatio(1);
    act(() => {
      media.set(resolutionQuery(2), true);
    });

    expect(media.listenerCount()).toBe(1);
  });

  it("stops watching when it goes away", () => {
    const { unmount } = renderHook(() => {
      useDevicePixelGrid();
    });

    unmount();

    expect(media.listenerCount()).toBe(0);
  });
});
