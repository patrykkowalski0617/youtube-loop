import { describe, expect, it } from "vitest";

import { getGrabZone } from "./getGrabZone";

const RANGE = { start: 3, end: 7 };

describe("getGrabZone", () => {
  it.each([
    [2, undefined],
    [3, "start"],
    [4, "move"],
    [5, "move"],
    [6, "end"],
    [7, undefined],
  ])("fret %i of a range from 3 up to 7", (fret, zone) => {
    expect(getGrabZone(fret, RANGE)).toBe(zone);
  });

  it("holds a range of one fret by its start", () => {
    expect(getGrabZone(3, { start: 3, end: 4 })).toBe("start");
  });
});
