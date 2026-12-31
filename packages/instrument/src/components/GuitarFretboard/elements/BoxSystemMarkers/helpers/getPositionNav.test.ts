import { describe, expect, it } from "vitest";

import { getPositionNav } from "./getPositionNav";

const positions = [
  { start: 4, label: "A" },
  { start: 9, label: "G" },
];

describe("getPositionNav", () => {
  it("offers no position jumps when there are no positions", () => {
    expect(getPositionNav([]).navActive).toBe(false);
  });

  it("offers the jumps once there are positions to move between", () => {
    expect(getPositionNav(positions).navActive).toBe(true);
  });

  it("names each position by the fret its window opens on", () => {
    expect([...getPositionNav(positions).boxByStart]).toEqual([
      [4, "A"],
      [9, "G"],
    ]);
  });
});
