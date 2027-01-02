// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { defaultVideoSettings, type Fragment } from "@/core";
import { updateSettings } from "@/player";
import { clearSelection, selectGroup } from "@/store";

import { useLoopedGroup } from "./useLoopedGroup";

const fragment = (id: string, start: number, end: number): Fragment => ({
  id,
  start,
  end,
  comment: "",
});
const fragments = [fragment("a", 0, 10), fragment("b", 10, 20), fragment("c", 20, 30)];

describe("useLoopedGroup", () => {
  afterEach(() => {
    cleanup();
    clearSelection();
    updateSettings(defaultVideoSettings());
  });

  it("names the fragments inside the selected group while it loops", () => {
    updateSettings({ fragments, start: 0, end: 10 });
    const { result } = renderHook(useLoopedGroup);
    expect(result.current).toEqual({ anchorId: "a", ids: [] });
    act(() => {
      updateSettings({ start: 10, end: 30 });
      selectGroup({ anchorId: "b", targetId: "c" });
    });
    expect(result.current).toEqual({ anchorId: "b", ids: ["b", "c"] });
  });
});
