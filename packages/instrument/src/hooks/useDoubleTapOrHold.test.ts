import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, renderHook } from "@testing-library/react";
import type { TouchEvent } from "react";

import { useDoubleTapOrHold } from "./useDoubleTapOrHold";

const DOUBLE_TAP_MS = 280;
const HOLD_MS = 500;

const onSingle = vi.fn();
const onDouble = vi.fn();

const gesture = () => {
  const { result, unmount } = renderHook(() => useDoubleTapOrHold(onSingle, onDouble));

  const touchAt = (x: number, y: number) =>
    ({ touches: [{ clientX: x, clientY: y }] }) as unknown as TouchEvent;

  return {
    unmount,
    click: () => {
      act(() => {
        result.current.handleClick();
      });
    },
    touchStart: (x = 0, y = 0) => {
      act(() => {
        result.current.handleTouchStart(touchAt(x, y));
      });
    },
    touchMove: (x: number, y: number) => {
      act(() => {
        result.current.handleTouchMove(touchAt(x, y));
      });
    },
    touchEnd: () => {
      act(() => {
        result.current.handleTouchEnd();
      });
    },
    touchCancel: () => {
      act(() => {
        result.current.handleTouchCancel();
      });
    },
  };
};

const wait = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

beforeEach(() => {
  vi.useFakeTimers();
  onSingle.mockClear();
  onDouble.mockClear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useDoubleTapOrHold", () => {
  it("waits before acting on a single tap, in case a second one follows", () => {
    const target = gesture();

    target.click();
    expect(onSingle).not.toHaveBeenCalled();

    wait(DOUBLE_TAP_MS);
    expect(onSingle).toHaveBeenCalledTimes(1);
  });

  it("takes a second tap inside the window as the double gesture", () => {
    const target = gesture();

    target.click();
    wait(DOUBLE_TAP_MS - 1);
    target.click();

    expect(onDouble).toHaveBeenCalledTimes(1);
    expect(onSingle).not.toHaveBeenCalled();
  });

  it("reads two unhurried taps as two separate single ones", () => {
    const target = gesture();

    target.click();
    wait(DOUBLE_TAP_MS);
    target.click();
    wait(DOUBLE_TAP_MS);

    expect(onSingle).toHaveBeenCalledTimes(2);
    expect(onDouble).not.toHaveBeenCalled();
  });

  it("reaches the double gesture by holding, without a second tap", () => {
    const target = gesture();

    target.touchStart();
    wait(HOLD_MS);

    expect(onDouble).toHaveBeenCalledTimes(1);
  });

  it("does not also fire the single gesture when the finger lifts after a hold", () => {
    const target = gesture();

    target.touchStart();
    wait(HOLD_MS);
    target.touchEnd();
    target.click();
    wait(DOUBLE_TAP_MS);

    expect(onSingle).not.toHaveBeenCalled();
    expect(onDouble).toHaveBeenCalledTimes(1);
  });

  it("goes back to normal taps after the hold has been consumed", () => {
    const target = gesture();

    target.touchStart();
    wait(HOLD_MS);
    target.touchEnd();
    target.click();

    target.click();
    wait(DOUBLE_TAP_MS);

    expect(onSingle).toHaveBeenCalledTimes(1);
  });

  it("lets a finger lifted early stay an ordinary tap", () => {
    const target = gesture();

    target.touchStart();
    wait(HOLD_MS - 1);
    target.touchEnd();
    wait(HOLD_MS);

    expect(onDouble).not.toHaveBeenCalled();
  });

  it("abandons the hold once the finger has clearly slid away", () => {
    const target = gesture();

    target.touchStart(0, 0);
    target.touchMove(0, 20);
    wait(HOLD_MS);

    expect(onDouble).not.toHaveBeenCalled();
  });

  it("forgives the small wobble of a finger holding still", () => {
    const target = gesture();

    target.touchStart(0, 0);
    target.touchMove(3, 4);
    wait(HOLD_MS);

    expect(onDouble).toHaveBeenCalledTimes(1);
  });

  it("drops the hold when the gesture is cancelled out from under it", () => {
    const target = gesture();

    target.touchStart();
    target.touchCancel();
    wait(HOLD_MS);

    expect(onDouble).not.toHaveBeenCalled();
  });

  it("starts the hold afresh on each new touch", () => {
    const target = gesture();

    target.touchStart();
    wait(HOLD_MS - 100);
    target.touchStart();
    wait(HOLD_MS - 100);
    expect(onDouble).not.toHaveBeenCalled();

    wait(100);
    expect(onDouble).toHaveBeenCalledTimes(1);
  });

  it("drops its pending timers when the component goes away", () => {
    const target = gesture();

    target.click();
    target.unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
