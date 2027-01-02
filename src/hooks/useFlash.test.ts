// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { useFlash } from "./useFlash";

const FLASH_MS = 100;

const pass = (ms: number): void => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

describe("useFlash", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("lights up when fired and goes out by itself", () => {
    const flash = renderHook(() => useFlash(FLASH_MS)).result;
    expect(flash.current[0]).toBe(false);

    act(() => {
      flash.current[1]();
    });
    expect(flash.current[0]).toBe(true);

    pass(FLASH_MS);
    expect(flash.current[0]).toBe(false);
  });

  it("starts its time anew when fired again", () => {
    const flash = renderHook(() => useFlash(FLASH_MS)).result;
    act(() => {
      flash.current[1]();
    });
    pass(FLASH_MS / 2);
    act(() => {
      flash.current[1]();
    });
    pass(FLASH_MS / 2);
    expect(flash.current[0]).toBe(true);
  });

  it("leaves no timer behind when its component goes away", () => {
    const { result, unmount } = renderHook(() => useFlash(FLASH_MS));
    act(() => {
      result.current[1]();
    });
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
