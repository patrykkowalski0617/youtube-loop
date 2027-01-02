// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { defaultGlobalSettings } from "@/core";
import { updateGlobal } from "@/player";

import { usePerformanceAttribute } from "./usePerformanceAttribute";

const marks = (): string[] =>
  document.documentElement.getAttributeNames().filter((name) => name.startsWith("data-ytloop"));

describe("usePerformanceAttribute", () => {
  afterEach(() => {
    cleanup();
    updateGlobal(defaultGlobalSettings());
  });

  it("marks the page only for what differs from the full look", () => {
    updateGlobal({ performance: "full", videoOff: false });
    renderHook(usePerformanceAttribute);
    expect(marks()).toEqual([]);

    act(() => {
      updateGlobal({ performance: "light", videoOff: true, collapsed: false });
    });
    expect(marks()).toHaveLength(2);
    expect(document.documentElement.getAttribute("data-ytloop-perf")).toBe("light");
  });

  it("takes its marks away with it", () => {
    updateGlobal({ performance: "light", videoOff: true, collapsed: false });
    renderHook(usePerformanceAttribute).unmount();
    expect(marks()).toEqual([]);
  });
});
