import { describe, it, expect } from "vitest";
import type { BoxPosition } from "#data";
import { itemAt } from "#utils";
import { getBoxFretMarkers } from "./getBoxFretMarkers";

const all: BoxPosition[] = [
  { boxName: "E", baseFretIndex: 0 },
  { boxName: "A", baseFretIndex: 5 },
  { boxName: "C", baseFretIndex: 8 },
];

const NO_RANGE = { start: 0, end: 0 };

describe("getBoxFretMarkers()", () => {
  it("should produce one marker per fret", () => {
    expect(getBoxFretMarkers(all, [], 12, NO_RANGE).markers).toHaveLength(12);
  });

  it("should place chord names at their base frets", () => {
    const { markers } = getBoxFretMarkers(all, [], 10, NO_RANGE);
    expect(markers[0]?.boxName).toBe("E");
    expect(markers[5]?.boxName).toBe("A");
    expect(markers[8]?.boxName).toBe("C");
  });

  it("should leave frets without a chord undefined", () => {
    const { markers } = getBoxFretMarkers(all, [], 10, NO_RANGE);
    expect(itemAt(markers, 1).boxName).toBeUndefined();
  });

  it("should light the whole selected range as one block, spacers included", () => {
    const inRange: BoxPosition[] = [
      { boxName: "A", baseFretIndex: 5 },
      { boxName: "C", baseFretIndex: 8 },
    ];
    const { markers } = getBoxFretMarkers(all, inRange, 10, {
      start: 5,
      end: 9,
    });

    expect(markers.map((m) => m.isInRange)).toEqual([
      false,
      false,
      false,
      false,
      false,
      true,
      true,
      true,
      true,
      false,
    ]);
  });

  it("should not light anything outside the selected range", () => {
    const inRange: BoxPosition[] = [{ boxName: "A", baseFretIndex: 5 }];
    const { markers } = getBoxFretMarkers(all, inRange, 10, {
      start: 5,
      end: 6,
    });
    expect(markers[4]?.isInRange).toBe(false);
    expect(markers[5]?.isInRange).toBe(true);
    expect(markers[6]?.isInRange).toBe(false);
  });

  it("should prefer the in-range name over the global name at the same fret", () => {
    const allConflicting: BoxPosition[] = [
      { boxName: "X", baseFretIndex: 5 },
    ];
    const inRange: BoxPosition[] = [{ boxName: "A", baseFretIndex: 5 }];
    const { markers } = getBoxFretMarkers(
      allConflicting,
      inRange,
      10,
      NO_RANGE,
    );
    expect(markers[5]?.boxName).toBe("A");
  });

  it("should keep the first name when the global list repeats a fret", () => {
    const allDuplicated: BoxPosition[] = [
      { boxName: "G", baseFretIndex: 3 },
      { boxName: "Gdup", baseFretIndex: 3 },
    ];
    const { markers } = getBoxFretMarkers(allDuplicated, [], 10, NO_RANGE);
    expect(markers[3]?.boxName).toBe("G");
  });

  it("should report nothing in range, even within bounds, for an empty list", () => {
    const result = getBoxFretMarkers(all, [], 10, { start: 0, end: 5 });
    expect(result.hasInRange).toBe(false);
    expect(result.markers.every((m) => !m.isInRange)).toBe(true);
  });

  it("should report an in-range hit when present", () => {
    const inRange: BoxPosition[] = [{ boxName: "A", baseFretIndex: 5 }];
    expect(getBoxFretMarkers(all, inRange, 10, NO_RANGE).hasInRange).toBe(
      true,
    );
  });

});
