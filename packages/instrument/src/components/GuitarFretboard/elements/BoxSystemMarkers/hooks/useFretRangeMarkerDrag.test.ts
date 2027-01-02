import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderHook } from "@testing-library/react";

import { MIN_FRET_RANGE_SPAN, numberOfFrets } from "#components/GuitarFretboard/constants";
import type { useSegmentRangeDrag as segmentRangeDrag } from "#components/ui";
import { fretboardEventSpies } from "#test/fretboardEventSpies";
import {
  FretboardHarness,
  resetFretboardHarness,
  useFretboardHarness,
} from "#test/fretboardHarness";
import { itemAt } from "#utils";

import { useFretRangeMarkerDrag } from "./useFretRangeMarkerDrag";

type SegmentDragParams = Parameters<typeof segmentRangeDrag>[0];

const { useSegmentRangeDrag, matchMedia } = vi.hoisted(() => ({
  useSegmentRangeDrag: vi.fn<(params: SegmentDragParams) => object>(() => ({
    trackRef: { current: null },
    onPointerDown: vi.fn(),
    consumeDragFlag: vi.fn(),
  })),
  matchMedia: { matches: false },
}));

vi.mock("#components/ui", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSegmentRangeDrag,
}));

vi.mock("#hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useMediaQuery: () => matchMedia.matches,
}));

const params = (): SegmentDragParams => {
  const [latest] = itemAt(useSegmentRangeDrag.mock.calls.slice(-1), 0);
  return latest;
};

const mount = () =>
  renderHook(() => useFretRangeMarkerDrag(), {
    wrapper: FretboardHarness,
  });

const spies = fretboardEventSpies();
const { onRangeChange } = spies;

beforeEach(() => {
  onRangeChange.mockClear();
  useSegmentRangeDrag.mockClear();
  matchMedia.matches = false;
  resetFretboardHarness();
  useFretboardHarness.setState({ events: spies });
});

describe("useFretRangeMarkerDrag", () => {
  it("hands the markers the last fret in the range, not the one past it", () => {
    mount();

    expect(params().range).toEqual({ start: 7, end: 11 });
  });

  it("reports a dragged marker as the learner's range, ending past its last fret", () => {
    mount();

    params().onChange({ start: 3, end: 8 });

    expect(onRangeChange).toHaveBeenCalledWith({ start: 3, end: 9 }, "user");
  });

  it("drags from what was asked for, so its own corrections do not pile up", () => {
    useFretboardHarness.setState({
      range: { start: 4, end: 9 },
      shownRange: { start: 4, end: 10 },
    });
    mount();

    expect(params().range).toEqual({ start: 4, end: 8 });
  });

  it("spans the whole neck", () => {
    mount();

    expect(params().totalSegments).toBe(numberOfFrets);
  });

  it("keeps the window at least a full shape wide", () => {
    mount();

    expect(params().minSpan).toBe(MIN_FRET_RANGE_SPAN - 1);
  });

  it("leaves the window unlimited when the neck has room for any of it", () => {
    mount();

    expect(params().maxSpan).toBeUndefined();
  });

  it("caps the window at what a narrow screen can fit", () => {
    useFretboardHarness.setState({ maxSpan: 6 });
    mount();

    expect(params().maxSpan).toBe(5);
  });

  it("lets a marker be grabbed from outside the window, so the neck can be reached", () => {
    mount();

    expect(params().grabFromOutside).toBe(true);
  });

  it("stops the whole window being dragged on a phone, where scrolling moves it", () => {
    matchMedia.matches = true;
    mount();

    expect(params().disableMove).toBe(true);
  });

  it("lets the window be dragged as a whole on a desktop", () => {
    mount();

    expect(params().disableMove).toBe(false);
  });
});
