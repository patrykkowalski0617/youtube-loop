// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { hoverPitch, pitchStore } from "@/store";

import { useHoveredPitch } from "./useHoveredPitch";

describe("useHoveredPitch", () => {
  afterEach(() => {
    cleanup();
    hoverPitch(null);
  });

  it("knows the note under the pointer and lets go of it when it goes away", () => {
    const { result, unmount } = renderHook(useHoveredPitch);
    act(() => {
      hoverPitch("C-4");
    });
    expect(result.current).toBe("C-4");
    unmount();
    expect(pitchStore.getState().noteId).toBeNull();
  });
});
