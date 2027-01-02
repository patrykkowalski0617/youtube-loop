import { describe, expect, it } from "vitest";

import { renderHook } from "@testing-library/react";

import { useBoxMarkers } from "./useBoxMarkers";

const WINDOW = { start: 7, end: 12 };
const WHOLE_NECK = { start: 0, end: 25 };

describe("useBoxMarkers()", () => {
  it("should be empty without a key", () => {
    const { result } = renderHook(() => useBoxMarkers(WINDOW, null));
    expect(result.current.allBoxes).toEqual([]);
    expect(result.current.inRangeBoxes).toEqual([]);
  });

  it("should place every system within the playable fret span", () => {
    const { result } = renderHook(() => useBoxMarkers(WINDOW, "C"));
    expect(result.current.allBoxes.length).toBeGreaterThan(0);
    result.current.allBoxes.forEach(({ baseFretIndex }) => {
      expect(baseFretIndex).toBeGreaterThanOrEqual(0);
      expect(baseFretIndex).toBeLessThanOrEqual(24);
    });
  });

  it("should select the systems inside the current range", () => {
    const { result } = renderHook(() => useBoxMarkers(WINDOW, "C"));
    const { allBoxes, inRangeBoxes } = result.current;
    const expected = allBoxes.filter(
      ({ baseFretIndex }) => baseFretIndex >= 7 && baseFretIndex < 12,
    );
    expect(inRangeBoxes).toEqual(expected);
  });

  it("should widen the in-range selection as the range grows", () => {
    const { result } = renderHook(() => useBoxMarkers(WHOLE_NECK, "C"));
    expect(result.current.inRangeBoxes).toEqual(result.current.allBoxes);
  });
});
