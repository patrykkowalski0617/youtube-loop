// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { defaultGlobalSettings, patchWindows, type WindowMode } from "@/core";
import { playerState, updateGlobal } from "@/player";
import { mountWindows, resetWindows, setWindowsShown } from "@/store";

import { useWindowShown } from "./useWindowShown";

const putTempo = (mode: WindowMode): void => {
  updateGlobal({ windows: patchWindows(playerState().global.windows, "tempo", { mode }) });
};

describe("useWindowShown", () => {
  afterEach(() => {
    cleanup();
    resetWindows();
    updateGlobal(defaultGlobalSettings());
  });

  it("shows a window only when it is open and the windows are shown at all", () => {
    putTempo("open");
    const { result } = renderHook(() => useWindowShown("tempo"));
    expect(result.current).toBe(false);
    act(() => {
      mountWindows();
      setWindowsShown(true);
    });
    expect(result.current).toBe(true);
    act(() => {
      putTempo("minimized");
    });
    expect(result.current).toBe(false);
  });
});
