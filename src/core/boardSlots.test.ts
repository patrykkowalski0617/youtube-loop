import { describe, expect, it } from "vitest";

import { openingSlots, prepareBoard, showBoard, upcomingPointId } from "./boardSlots";
import { type FretPoint } from "./types";

const POINTS: FretPoint[] = [10, 20, 30].map((time) => ({ id: `p${time}`, time, state: null }));

describe("board slots", () => {
  it("opens with the reached point in front and nothing behind", () => {
    expect(openingSlots("a")).toEqual({ ids: ["a", undefined], front: 0 });
  });

  it("prepares a board behind the one shown", () => {
    expect(prepareBoard(openingSlots("a"), "b")).toEqual({ ids: ["a", "b"], front: 0 });
  });

  it("only swaps when the prepared point is reached", () => {
    const prepared = prepareBoard(openingSlots("a"), "b");

    expect(showBoard(prepared, "b")).toEqual({ ids: ["a", "b"], front: 1 });
  });

  it("redraws the front for a point nobody prepared", () => {
    const prepared = prepareBoard(openingSlots("a"), "b");

    expect(showBoard(prepared, "c")).toEqual({ ids: ["c", "b"], front: 0 });
  });

  it("stays the same object when there is nothing to do", () => {
    const prepared = prepareBoard(openingSlots("a"), "b");

    expect(showBoard(prepared, "a")).toBe(prepared);
    expect(prepareBoard(prepared, "b")).toBe(prepared);
    expect(prepareBoard(prepared, undefined)).toBe(prepared);
  });

  it("treats the blank board before the first point like any other", () => {
    const prepared = prepareBoard(openingSlots("a"), null);

    expect(showBoard(prepared, null)).toEqual({ ids: ["a", null], front: 1 });
  });
});

describe("upcomingPointId", () => {
  it("expects the next point in time", () => {
    expect(upcomingPointId(POINTS, "p10", null)).toBe("p20");
    expect(upcomingPointId(POINTS, null, null)).toBe("p10");
  });

  it("expects a replay from the beginning after the last point", () => {
    expect(upcomingPointId(POINTS, "p30", null)).toBeNull();
  });

  it("expects the point in force at the loop start when the loop ends first", () => {
    expect(upcomingPointId(POINTS, "p20", { start: 15, end: 25 })).toBe("p10");
    expect(upcomingPointId(POINTS, "p10", { start: 15, end: 25 })).toBe("p20");
  });
});
