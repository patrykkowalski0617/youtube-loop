import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderHook } from "@testing-library/react";

import type { useSegmentRangeDrag as segmentRangeDrag } from "#components/ui";
import { itemAt } from "#utils";
import { STRINGS_CONFIG } from "../constants";

import { useStringRangeDrag } from "./useStringRangeDrag";

type SegmentDragParams = Parameters<typeof segmentRangeDrag>[0];

const { useSegmentRangeDrag } = vi.hoisted(() => ({
  useSegmentRangeDrag: vi.fn<(params: SegmentDragParams) => object>(() => ({
    trackRef: { current: null },
    onPointerDown: vi.fn(),
    consumeDragFlag: vi.fn(),
  })),
}));

vi.mock("#components/ui", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSegmentRangeDrag,
}));

const params = (): SegmentDragParams => {
  const [latest] = itemAt(useSegmentRangeDrag.mock.calls.slice(-1), 0);
  return latest;
};

const onVisibleStringsChange = vi.fn<(strings: number[]) => void>();

const mount = (visibleStrings: number[]) =>
  renderHook(() => useStringRangeDrag(visibleStrings, onVisibleStringsChange));

const visible = () => itemAt(onVisibleStringsChange.mock.calls.slice(-1), 0)[0];

beforeEach(() => {
  useSegmentRangeDrag.mockClear();
  onVisibleStringsChange.mockClear();
});

describe("useStringRangeDrag", () => {
  it("draws the handles around the strings on show", () => {
    mount([1, 2, 3]);

    expect(params().range).toEqual({ start: 1, end: 3 });
  });

  it("runs down the strings rather than along the neck", () => {
    mount([0, 1, 2, 3, 4, 5]);

    expect(params().orientation).toBe("vertical");
    expect(params().totalSegments).toBe(STRINGS_CONFIG.length);
  });

  it("reads the handles off the outermost strings, whatever order they came in", () => {
    mount([4, 1, 3]);

    expect(params().range).toEqual({ start: 1, end: 4 });
  });

  it("collapses onto the first string when nothing is on show", () => {
    mount([]);

    expect(params().range).toEqual({ start: 0, end: 0 });
  });

  it("shows every string between the two handles, not just the ends", () => {
    mount([0, 1]);

    params().onChange({ start: 1, end: 4 });

    expect(visible()).toEqual([1, 2, 3, 4]);
  });

  it("shows the single string both handles land on", () => {
    mount([0, 1]);

    params().onChange({ start: 3, end: 3 });

    expect(visible()).toEqual([3]);
  });

  it("reads a range dragged upwards the same as one dragged down", () => {
    mount([0, 1]);

    params().onChange({ start: 4, end: 2 });

    expect(visible()).toEqual([2, 3, 4]);
  });
});
