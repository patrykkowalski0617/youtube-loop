// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { notePageChanged } from "@/store";

import { useWatchPage } from "./useWatchPage";

describe("useWatchPage", () => {
  afterEach(() => {
    cleanup();
    history.replaceState(null, "", "/");
  });

  it("knows after every change of page whether a video is open", () => {
    history.replaceState(null, "", "/feed");
    const { result } = renderHook(useWatchPage);
    expect(result.current).toBe(false);

    history.replaceState(null, "", "/watch?v=abc");
    act(notePageChanged);
    expect(result.current).toBe(true);
  });
});
