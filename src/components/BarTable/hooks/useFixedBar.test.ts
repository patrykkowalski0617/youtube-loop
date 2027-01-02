// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { heardChordState } from "@/components/PackageSurface";
import { type BeatGrid, withDetectedPoints } from "@/core";
import { evenGrid } from "@/testing/songs";

import { useFixedBar } from "./useFixedBar";

const BARS = 8;
const grid = evenGrid(BARS * 4, 1);
const [E, A, D_MAJOR] = [4, 9, 2];

const songOf = ({ downbeats }: BeatGrid) =>
  withDetectedPoints(
    [],
    downbeats.map((time, i) => ({
      time,
      state: heardChordState({ root: i % 2 ? A : E, family: "major", seventh: "none" }, D_MAJOR),
    })),
  );
const points = songOf(grid);

const reading = (target: number | null) =>
  renderHook(() => useFixedBar({ grid, points, origin: points, target, part: "whole" })).result
    .current;

afterEach(cleanup);

describe("useFixedBar", () => {
  it("reads the chord of the chosen bar and the bars that repeat it", () => {
    const { present, before, similar, shapes } = reading(2);
    expect([present, before]).toEqual(["E", "E"]);
    expect(similar).toEqual([0, 4, 6]);
    expect(shapes?.chord).toBe("E");
  });

  it("offers the chords of the key", () => {
    expect(reading(1).choices.inKey.map(({ name }) => name)).toContain("F#m");
  });

  it("offers nothing while no bar is chosen", () => {
    const { present, similar, choices, shapes } = reading(null);
    expect(present).toBe("");
    expect(similar).toEqual([]);
    expect(choices.inKey).toEqual([]);
    expect(shapes).toBeNull();
  });
});
