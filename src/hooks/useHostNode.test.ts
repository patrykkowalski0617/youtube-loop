// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { notePageChanged } from "@/store";

import { useHostNode } from "./useHostNode";

describe("useHostNode", () => {
  afterEach(() => {
    cleanup();
    document.body.replaceChildren();
  });

  it("finds the node as soon as the page tells that it has changed", () => {
    const { result } = renderHook(() => useHostNode("#player"));
    expect(result.current).toBeNull();

    document.body.innerHTML = '<div id="player"></div>';
    act(notePageChanged);

    expect(result.current).toBe(document.getElementById("player"));
  });
});
