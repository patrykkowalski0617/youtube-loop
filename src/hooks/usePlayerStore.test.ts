// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { setPlayerState } from "@/player";

import { usePlayerStore } from "./usePlayerStore";

describe("usePlayerStore", () => {
  afterEach(() => {
    cleanup();
    setPlayerState({ playing: false, duration: null });
  });

  it("draws again for the chosen part of the state and for no other", () => {
    let drawn = 0;
    const { result } = renderHook(() => {
      drawn += 1;
      return usePlayerStore((s) => s.playing);
    });
    act(() => {
      setPlayerState({ duration: 100 });
    });
    expect(drawn).toBe(1);
    act(() => {
      setPlayerState({ playing: true });
    });
    expect(result.current).toBe(true);
  });
});
