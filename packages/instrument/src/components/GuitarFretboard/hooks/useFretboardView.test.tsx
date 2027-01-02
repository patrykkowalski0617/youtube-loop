import { describe, expect, it } from "vitest";

import { type ReactNode } from "react";

import { renderHook } from "@testing-library/react";

import type { FretboardViewProps } from "../types";

import {
  FretboardDisplayContext,
  FretboardRangeContext,
  useFretboardDisplay,
  useFretboardRange,
  useFretboardViewValues,
} from "./useFretboardView";

const ASKED = { start: 5, end: 10 };
const SHOWN = { start: 5, end: 11 };
const PLAYED = { start: 6, end: 10 };

const values = (initialProps: FretboardViewProps) =>
  renderHook((props: FretboardViewProps) => useFretboardViewValues(props), {
    initialProps,
  });

describe("useFretboardViewValues", () => {
  it("shows and plays the asked range when nothing corrects it", () => {
    const { result } = values({ range: ASKED });

    expect(result.current.rangeView).toEqual({
      asked: ASKED,
      shown: ASKED,
      played: ASKED,
      maxSpan: null,
      rangeLocked: false,
      positions: [],
    });
  });

  it("keeps the shown and played ranges apart from the asked one", () => {
    const { result } = values({
      range: ASKED,
      shownRange: SHOWN,
      playedRange: PLAYED,
      maxSpan: 6,
    });

    expect(result.current.rangeView).toEqual({
      asked: ASKED,
      shown: SHOWN,
      played: PLAYED,
      maxSpan: 6,
      rangeLocked: false,
      positions: [],
    });
  });

  it("plays the asked range, not the widened one, when only the shown range is given", () => {
    const { result } = values({ range: ASKED, shownRange: SHOWN });

    expect(result.current.rangeView.played).toBe(ASKED);
  });

  it("shows an editable board with every string and no intervals by default", () => {
    const { result } = values({ range: ASKED });

    expect(result.current.displayView).toEqual({
      visibleStrings: [0, 1, 2, 3, 4, 5],
      showIntervals: false,
      isPlaying: false,
      editable: true,
      shapeHidden: false,
      fingeringVariant: null,
      noteEditing: false,
    });
  });

  it("passes the strings and intervals it was given", () => {
    const { result } = values({
      range: ASKED,
      visibleStrings: [1, 2],
      showIntervals: true,
    });

    expect(result.current.displayView).toMatchObject({
      visibleStrings: [1, 2],
      showIntervals: true,
    });
  });

  it("passes the exercise flags it was given", () => {
    const { result } = values({
      range: ASKED,
      rangeLocked: true,
      editable: false,
      shapeHidden: true,
      fingeringVariant: 2,
    });

    expect(result.current.rangeView.rangeLocked).toBe(true);
    expect(result.current.displayView).toMatchObject({
      editable: false,
      shapeHidden: true,
      fingeringVariant: 2,
    });
  });

  it("tells the board whether the sequence is playing", () => {
    const { result } = values({ range: ASKED, isPlaying: true });

    expect(result.current.displayView.isPlaying).toBe(true);
  });

  it("keeps both views the same object while nothing changes", () => {
    const props = { range: ASKED, visibleStrings: [1, 2] };
    const { result, rerender } = values(props);
    const first = result.current;

    rerender({ ...props });

    expect(result.current.rangeView).toBe(first.rangeView);
    expect(result.current.displayView).toBe(first.displayView);
  });

  it("leaves the display view alone when only the range moves", () => {
    const props = { range: ASKED, visibleStrings: [1, 2] };
    const { result, rerender } = values(props);
    const first = result.current;

    rerender({ ...props, range: SHOWN });

    expect(result.current.rangeView).not.toBe(first.rangeView);
    expect(result.current.displayView).toBe(first.displayView);
  });

  it("leaves the range view alone when only the strings change", () => {
    const props = { range: ASKED, visibleStrings: [1, 2] };
    const { result, rerender } = values(props);
    const first = result.current;

    rerender({ ...props, visibleStrings: [3] });

    expect(result.current.rangeView).toBe(first.rangeView);
    expect(result.current.displayView).not.toBe(first.displayView);
  });
});

describe("useFretboardRange and useFretboardDisplay", () => {
  it("read the views the board provides", () => {
    const rangeView = {
      asked: ASKED,
      shown: SHOWN,
      played: PLAYED,
      maxSpan: null,
      rangeLocked: false,
      positions: [],
    };
    const displayView = {
      visibleStrings: [2],
      showIntervals: true,
      isPlaying: false,
      editable: true,
      shapeHidden: false,
      fingeringVariant: null,
      noteEditing: false,
    };
    const wrapper = ({ children }: { children: ReactNode }) => (
      <FretboardRangeContext.Provider value={rangeView}>
        <FretboardDisplayContext.Provider value={displayView}>
          {children}
        </FretboardDisplayContext.Provider>
      </FretboardRangeContext.Provider>
    );

    const { result } = renderHook(
      () => ({ range: useFretboardRange(), display: useFretboardDisplay() }),
      { wrapper },
    );

    expect(result.current.range).toBe(rangeView);
    expect(result.current.display).toBe(displayView);
  });

  it("refuse to run outside a fretboard", () => {
    expect(() => renderHook(() => useFretboardRange())).toThrow(
      "A fretboard part was rendered outside GuitarFretboard.",
    );
    expect(() => renderHook(() => useFretboardDisplay())).toThrow(
      "A fretboard part was rendered outside GuitarFretboard.",
    );
  });
});
