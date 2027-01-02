// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { defaultVideoSettings, type FretPoint } from "@/core";
import { setPlayerState, updateSettings } from "@/player";

import { usePointInForce } from "./usePointInForce";

const points: FretPoint[] = ["a", "b"].map((id, time) => ({ id, time, state: null }));

describe("usePointInForce", () => {
  afterEach(() => {
    cleanup();
    updateSettings(defaultVideoSettings());
    setPlayerState({ activePointId: null });
  });

  it("finds the point that playback has reached", () => {
    updateSettings({ points });
    setPlayerState({ activePointId: "b" });
    expect(renderHook(usePointInForce).result.current).toEqual({
      points,
      index: 1,
      point: points[1],
    });
  });

  it("has no point before the first one", () => {
    updateSettings({ points });
    expect(renderHook(usePointInForce).result.current).toMatchObject({ index: -1, point: null });
  });
});
