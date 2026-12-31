import { describe, it, expect } from "vitest";
import type { BoxPosition } from "#data";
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
    expect(markers[0].boxName).toBe("E");
    expect(markers[5].boxName).toBe("A");
    expect(markers[8].boxName).toBe("C");
  });

  it("should leave frets without a chord undefined", () => {
    const { markers } = getBoxFretMarkers(all, [], 10, NO_RANGE);
    expect(markers[1].boxName).toBeUndefined();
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
    expect(markers[4].isInRange).toBe(false);
    expect(markers[5].isInRange).toBe(true);
    expect(markers[6].isInRange).toBe(false);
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
    expect(markers[5].boxName).toBe("A");
  });

  it("should keep the first name when the global list repeats a fret", () => {
    const allDuplicated: BoxPosition[] = [
      { boxName: "G", baseFretIndex: 3 },
      { boxName: "Gdup", baseFretIndex: 3 },
    ];
    const { markers } = getBoxFretMarkers(allDuplicated, [], 10, NO_RANGE);
    expect(markers[3].boxName).toBe("G");
  });

  it("should join in-range base frets into the animation key", () => {
    const inRange: BoxPosition[] = [
      { boxName: "A", baseFretIndex: 5 },
      { boxName: "C", baseFretIndex: 8 },
    ];
    expect(getBoxFretMarkers(all, inRange, 10, NO_RANGE).animationKey).toBe(
      "5,8",
    );
  });

  it("should report nothing in range, even within bounds, for an empty list", () => {
    const result = getBoxFretMarkers(all, [], 10, { start: 0, end: 5 });
    expect(result.hasInRange).toBe(false);
    expect(result.animationKey).toBe("");
    expect(result.markers.every((m) => !m.isInRange)).toBe(true);
  });

  it("should report an in-range hit when present", () => {
    const inRange: BoxPosition[] = [{ boxName: "A", baseFretIndex: 5 }];
    expect(getBoxFretMarkers(all, inRange, 10, NO_RANGE).hasInRange).toBe(
      true,
    );
  });

  describe("animation range", () => {
    const inRange: BoxPosition[] = [
      { boxName: "A", baseFretIndex: 5 },
      { boxName: "C", baseFretIndex: 8 },
    ];

    it("should drop frets the widening added to the animation key", () => {
      const asked = { start: 5, end: 8 };
      const widened = { start: 5, end: 9 };

      expect(
        getBoxFretMarkers(all, inRange, 10, widened, asked).animationKey,
      ).toBe("5");
    });

    it("should keep the animation key identical across a widening", () => {
      const asked = { start: 5, end: 8 };
      const narrow = inRange.filter(({ baseFretIndex }) => baseFretIndex < 8);

      const before = getBoxFretMarkers(all, narrow, 10, asked, asked);
      const after = getBoxFretMarkers(
        all,
        inRange,
        10,
        { start: 5, end: 9 },
        asked,
      );

      expect(after.animationKey).toBe(before.animationKey);
    });

    it("should still light the frets the widening added", () => {
      const { markers } = getBoxFretMarkers(
        all,
        inRange,
        10,
        { start: 5, end: 9 },
        { start: 5, end: 8 },
      );

      expect(markers[8].isInRange).toBe(true);
    });

    it("should behave as before when no animation range is given", () => {
      const range = { start: 5, end: 9 };

      expect(getBoxFretMarkers(all, inRange, 10, range).animationKey).toBe(
        "5,8",
      );
    });
  });
});
