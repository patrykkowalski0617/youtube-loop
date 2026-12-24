import { describe, expect, it } from "vitest";

import { earliestSelectedPercent, stripBox } from "./timelineGeometry";

const PLAYER = { left: 100, top: 50, bottom: 410, width: 640 };
const BAR = { left: 112, top: 380, bottom: 385, width: 616 };
const DURATION = 200;
const FRAGMENTS = [
  { id: "a", start: 60, end: 80, comment: "" },
  { id: "b", start: 20, end: 30, comment: "" },
  { id: "c", start: 10, end: 15, comment: "" },
];

describe("stripBox", () => {
  it("lines the strip up with the progress bar, measured from the player", () => {
    expect(stripBox(BAR, PLAYER)).toEqual({ left: 12, width: 616, bottom: 30 });
  });

  it("gives nothing while the bar has no width", () => {
    expect(stripBox({ ...BAR, width: 0 }, PLAYER)).toBeNull();
  });
});

describe("earliestSelectedPercent", () => {
  it("places the dock at the earliest selected fragment, ignoring unselected ones", () => {
    expect(earliestSelectedPercent(FRAGMENTS, ["a", "b"], DURATION)).toBe(10);
  });
});
