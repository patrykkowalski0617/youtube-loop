import { beforeEach, describe, expect, it } from "vitest";

import { act, renderHook } from "@testing-library/react";

import { _4 } from "#data";
import {
  resetFretboardHarness,
  setHarnessMarks,
  setHarnessShape,
  useFretboardHarness,
} from "#test/fretboardHarness";
import type { SegmentRange } from "#types";
import { computeBrickGrid } from "../helpers/computeBrickGrid";

import type { GeneratedShape } from "./useGeneratedShape";
import { useNoteBuffer } from "./useNoteBuffer";

const grid = computeBrickGrid({
  unifiedMusicKeysDataKey: "C",
  baseChordDataKey: "BaseChord1",
  guitarShapeDataKey: "M7",
  semitoneOffsetFromMajorRoot: 0,
});

interface Props {
  shape: GeneratedShape[][];
  range: SegmentRange;
  visibleStrings: readonly number[];
  editable: boolean;
}

const WINDOW = { start: 7, end: 12 };
const MOVED = { start: 3, end: 8 };
const ALL_STRINGS = [0, 1, 2, 3, 4, 5];

const initial: Props = {
  shape: grid,
  range: WINDOW,
  visibleStrings: ALL_STRINGS,
  editable: true,
};

const mount = () =>
  renderHook(
    ({ shape, range, visibleStrings, editable }: Props) =>
      useNoteBuffer(
        shape,
        useFretboardHarness((s) => s.state),
        {
          asked: range,
          shown: range,
          played: range,
          maxSpan: null,
          rangeLocked: false,
          positions: [],
        },
        {
          visibleStrings,
          showIntervals: false,
          isPlaying: useFretboardHarness((s) => s.isPlaying ?? false),
          editable,
          shapeHidden: false,
          fingeringVariant: editable ? null : 0,
          noteEditing: false,
        },
      ),
    { initialProps: initial },
  );

beforeEach(() => {
  resetFretboardHarness();
  setHarnessShape({
    unifiedMusicKeysDataKey: "C",
    baseChordDataKey: "BaseChord1",
    guitarShapeDataKey: "M7",
    semitoneOffsetFromMajorRoot: 0,
  });
});

describe("useNoteBuffer", () => {
  it("holds the notes on the very first render", () => {
    const { result } = mount();

    expect(result.current.grid).toBe(grid);
    expect(result.current.baseChordKeys.size).toBeGreaterThan(0);
  });

  it.each<[string, Partial<Props>]>([
    ["the fret window moves", { range: MOVED }],
    ["the learner hides some strings", { visibleStrings: [0, 1, 2, 3] }],
    ["an exercise takes the neck over", { editable: false }],
    ["the shape is generated anew", { shape: grid.map((row) => [...row]) }],
  ])("has new notes in the same render when %s", (_, change) => {
    const { result, rerender } = mount();
    const before = result.current;

    rerender({ ...initial, ...change });

    expect(result.current).not.toBe(before);
  });

  it("marks a doubled note only on an editable board", () => {
    const shapeWide = { start: 5, end: 5 + _4 };
    const { result, rerender } = mount();

    rerender({ ...initial, range: shapeWide });
    expect(result.current.duplicateNoteId).toBe("E-4");

    rerender({ ...initial, range: shapeWide, editable: false });
    expect(result.current.duplicateNoteId).toBeNull();
  });

  it("holds still while the sequence is running, and catches up after", () => {
    const { result, rerender } = mount();
    act(() => {
      useFretboardHarness.setState({ isPlaying: true });
    });
    const held = result.current;

    rerender({ ...initial, range: MOVED });
    expect(result.current).toBe(held);

    act(() => {
      useFretboardHarness.setState({ isPlaying: false });
    });
    expect(result.current).not.toBe(held);
  });

  it("stays the same object when only the hover changes", () => {
    const { result } = mount();
    const before = result.current;

    act(() => {
      setHarnessMarks({ hoverNoteId: "C-4" });
    });

    expect(result.current).toBe(before);
  });
});
