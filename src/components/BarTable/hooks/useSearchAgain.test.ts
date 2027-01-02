// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { heardChordState } from "@/components/PackageSurface";
import { defaultVideoSettings, HEARING_VERSION, withDetectedPoints } from "@/core";
import { updateSettings } from "@/player";
import { evenGrid } from "@/testing/songs";

import { useSearchAgain } from "./useSearchAgain";

const { findMusic } = vi.hoisted(() => ({ findMusic: vi.fn(() => Promise.resolve()) }));

vi.mock("@/player", async (original) => ({ ...(await original<object>()), findMusic }));

const heardWith = (version: number): void => {
  const state = heardChordState({ root: 0, family: "major", seventh: "none" }, 0);
  updateSettings({
    grid: { ...evenGrid(8, 1), heard: { version, phrase: 4, rows: [] } },
    points: withDetectedPoints([], [{ time: 0, state }]),
  });
};

const press = (result: { current: ReturnType<typeof useSearchAgain> }): void => {
  act(() => {
    result.current.press();
  });
};

describe("useSearchAgain", () => {
  afterEach(() => {
    cleanup();
    findMusic.mockClear();
    updateSettings(defaultVideoSettings());
  });

  it("searches at once when there is nothing to lose", () => {
    heardWith(HEARING_VERSION);
    const { result } = renderHook(useSearchAgain);
    press(result);
    expect(result.current).toMatchObject({ outdated: false, asking: false });
    expect(findMusic).toHaveBeenCalledOnce();
  });

  it("asks first when an older search would be replaced", () => {
    heardWith(HEARING_VERSION - 1);
    const { result } = renderHook(useSearchAgain);
    press(result);
    expect(result.current).toMatchObject({ outdated: true, asking: true });
    expect(findMusic).not.toHaveBeenCalled();

    act(() => {
      result.current.start();
    });
    expect(result.current.asking).toBe(false);
    expect(findMusic).toHaveBeenCalledOnce();
  });

  it("stops asking on a second press", () => {
    heardWith(HEARING_VERSION - 1);
    const { result } = renderHook(useSearchAgain);
    press(result);
    press(result);
    expect(result.current.asking).toBe(false);
    expect(findMusic).not.toHaveBeenCalled();
  });
});
