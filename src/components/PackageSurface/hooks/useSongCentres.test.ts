// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { defaultVideoSettings, type FretPoint } from "@/core";
import { setPlayerState, updateSettings } from "@/player";
import { evenGrid } from "@/testing/songs";
import { heardChordState, songKeyAt } from "../helpers";

import { useSongCentres } from "./useSongCentres";

const ROOTS = [0, 5, 7, 0];
const grid = evenGrid(ROOTS.length * 4, 1);
const points: FretPoint[] = ROOTS.map((root, i) => ({
  id: String(i),
  time: grid.downbeats[i] ?? 0,
  state: heardChordState({ root, family: "major", seventh: "none" }, 0),
}));

describe("useSongCentres", () => {
  afterEach(() => {
    cleanup();
    updateSettings(defaultVideoSettings());
    setPlayerState({ rowStarts: [] });
  });

  it("finds the key of the song, with or without a grid", () => {
    const { result } = renderHook(() => useSongCentres(points));
    expect(songKeyAt(result.current, 0)).toBe("C");
    act(() => {
      updateSettings({ grid });
    });
    expect(songKeyAt(result.current, 0)).toBe("C");
  });

  it("does not search again while nothing it goes by has changed", () => {
    const { result } = renderHook(() => useSongCentres(points));
    const before = result.current;
    act(() => {
      setPlayerState({ playing: true });
      setPlayerState({ playing: false });
    });
    expect(result.current).toBe(before);
    act(() => {
      setPlayerState({ rowStarts: [1] });
    });
    expect(result.current).not.toBe(before);
  });
});
