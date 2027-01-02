// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { useAnswer } from "./useAnswer";

const waitOut = (): void => {
  act(() => {
    vi.runOnlyPendingTimers();
  });
};

describe("useAnswer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("turns, says that it is done and waits again", () => {
    const { result } = renderHook(useAnswer);
    expect(result.current[0]).toBe("waiting");

    act(() => {
      result.current[1]();
    });
    expect(result.current[0]).toBe("turning");
    waitOut();
    expect(result.current[0]).toBe("done");
    waitOut();
    expect(result.current[0]).toBe("waiting");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("has nothing left to do once the button is gone", () => {
    const { result, unmount } = renderHook(useAnswer);
    act(() => {
      result.current[1]();
    });
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
