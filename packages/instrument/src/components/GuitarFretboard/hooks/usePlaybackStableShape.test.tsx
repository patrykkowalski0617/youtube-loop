import { beforeEach, describe, expect, it } from "vitest";

import { act, renderHook } from "@testing-library/react";

import {
  resetFretboardHarness,
  setHarnessShape,
  useFretboardHarness,
} from "#test/fretboardHarness";

import { usePlaybackStableShape } from "./usePlaybackStableShape";

const setBrick = (semitoneOffsetFromMajorRoot: number) => {
  setHarnessShape({
    unifiedMusicKeysDataKey: "C",
    baseChordDataKey: "BaseChord1",
    guitarShapeDataKey: "M7",
    semitoneOffsetFromMajorRoot,
  });
};

const setPlaying = (isPlaying: boolean) => {
  useFretboardHarness.setState({ isPlaying });
};

const useStableShape = () =>
  usePlaybackStableShape(
    useFretboardHarness((s) => s.state),
    useFretboardHarness((s) => s.isPlaying ?? false),
    true,
  );

describe("usePlaybackStableShape", () => {
  beforeEach(() => {
    resetFretboardHarness();
    setBrick(0);
  });

  it("follows the selection while the transport is stopped", () => {
    const { result, rerender } = renderHook(useStableShape);
    const before = result.current;

    act(() => {
      setBrick(5);
    });
    rerender();

    expect(result.current).not.toBe(before);
  });

  it("holds the grid still once playback starts", () => {
    const { result, rerender } = renderHook(useStableShape);
    const beforePlaying = result.current;

    act(() => {
      setPlaying(true);
    });
    rerender();
    expect(result.current).toBe(beforePlaying);

    act(() => {
      setBrick(5);
    });
    rerender();
    expect(result.current).toBe(beforePlaying);
  });

  it("picks the selection back up when playback stops", () => {
    const { result, rerender } = renderHook(useStableShape);
    const held = result.current;

    act(() => {
      setPlaying(true);
    });
    act(() => {
      setBrick(5);
    });
    rerender();
    expect(result.current).toBe(held);

    act(() => {
      setPlaying(false);
    });
    rerender();
    expect(result.current).not.toBe(held);
  });
});
