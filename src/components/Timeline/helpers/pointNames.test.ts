import { describe, expect, it } from "vitest";

import { heardChordState } from "@/components/PackageSurface";
import { type FretPoint } from "@/core";

import { pointNames } from "./pointNames";

const DURATION = 100;
const WIDTH = 1000;

const pointAt = (time: number, named = true): FretPoint => ({
  id: String(time),
  time,
  state: named ? heardChordState({ root: 0, family: "major", seventh: "none" }, 0) : null,
});

const rowsFor = (times: number[], width = WIDTH) =>
  [
    ...pointNames(
      times.map((time) => pointAt(time)),
      [],
      DURATION,
      width,
    ).values(),
  ].map(({ row }) => row);

describe("pointNames", () => {
  it("keeps the names in one row while there is room", () => {
    expect(rowsFor([10, 50, 90])).toEqual([0, 0, 0]);
  });

  it("moves names that would touch into other rows, and leaves out what has no room", () => {
    expect(rowsFor([10, 10.1, 10.2, 10.3])).toEqual([0, 1, 2]);
  });

  it("names only points that have a chord", () => {
    const names = pointNames([pointAt(10), pointAt(50, false)], [], DURATION, WIDTH);
    expect([...names]).toEqual([["10", { name: "C", row: 0 }]]);
  });

  it("waits for the width of the timeline", () => {
    expect(rowsFor([10], 0)).toEqual([]);
  });
});
