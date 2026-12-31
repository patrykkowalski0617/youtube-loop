import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

import type { SegmentRange } from "#types";
import { _4 } from "#data";
import {
  resetFretboardHarness,
  setHarnessMarks,
  setHarnessShape,
  useFretboardHarness,
} from "#test/fretboardHarness";

import { computeBrickGrid } from "../helpers/computeBrickGrid";
import { createFretboardController } from "../helpers/createFretboardController";
import type { GeneratedShape } from "./useGeneratedShape";
import { useNoteBufferSync } from "./useNoteBufferSync";

const show = vi.fn();
const controller = createFretboardController();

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
      useNoteBufferSync(
        controller,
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

const painted = () => show.mock.calls.at(-1)![0];

beforeEach(() => {
  show.mockClear();
  controller.setState({ show });
  resetFretboardHarness();
  setHarnessShape({
    unifiedMusicKeysDataKey: "C",
    baseChordDataKey: "BaseChord1",
    guitarShapeDataKey: "M7",
    semitoneOffsetFromMajorRoot: 0,
  });
});

describe("useNoteBufferSync", () => {
  it("paints the neck as soon as the fretboard is shown", () => {
    mount();

    expect(show).toHaveBeenCalledTimes(1);
    expect(painted().grid).toBe(grid);
  });

  it("paints what the pickers are currently set to", () => {
    setHarnessShape({ unifiedMusicKeysDataKey: "A" });
    mount();

    expect(painted().baseChordKeys.size).toBeGreaterThan(0);
  });

  it("repaints when the fret window moves", () => {
    const { rerender } = mount();

    rerender({ ...initial, range: MOVED });

    expect(show).toHaveBeenCalledTimes(2);
  });

  it("repaints when the learner hides some strings", () => {
    const { rerender } = mount();

    rerender({ ...initial, visibleStrings: [0, 1, 2, 3] });

    expect(show).toHaveBeenCalledTimes(2);
  });

  it("repaints when an exercise takes the neck over", () => {
    const { rerender } = mount();

    rerender({ ...initial, editable: false });

    expect(show).toHaveBeenCalledTimes(2);
  });

  it("paints for the board as editable or not as it was told", () => {
    const shapeWide = { start: 5, end: 5 + _4 };
    const { rerender } = mount();

    rerender({ ...initial, range: shapeWide });
    expect(painted().duplicateNoteId).toBe("E-4");

    rerender({ ...initial, range: shapeWide, editable: false });
    expect(painted().duplicateNoteId).toBeNull();
  });

  it("repaints on a freshly generated shape", () => {
    const { rerender } = mount();

    rerender({ ...initial, shape: grid.map((row) => [...row]) });

    expect(show).toHaveBeenCalledTimes(2);
  });

  it("leaves the buffer to the playback while the sequence is running", () => {
    const { rerender } = mount();
    act(() => useFretboardHarness.setState({ isPlaying: true }));
    show.mockClear();

    rerender({ ...initial, range: MOVED });

    expect(show).not.toHaveBeenCalled();
  });

  it("paints nothing itself while stopped and untouched", () => {
    mount();
    show.mockClear();

    act(() => setHarnessMarks({ hoverNoteId: "C-4" }));

    expect(show).not.toHaveBeenCalled();
  });
});
