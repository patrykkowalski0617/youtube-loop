import { describe, expect, it } from "vitest";

import { evenGrid } from "@/testing/songs";

import { tickPath } from "./tickPath";

const ticksIn = (path: string): number => path.match(/M/g)?.length ?? 0;

describe("tickPath", () => {
  it("draws a taller tick on the first beat of each bar", () => {
    expect(tickPath({ beats: [0, 1, 2], downbeats: [0, 2] })).toBe("M0 0V0.9M1 0V0.4M2 0V0.9");
  });

  it("draws the bars alone once the beats would run together", () => {
    const long = evenGrid(1000, 1);
    expect(ticksIn(tickPath(long))).toBe(long.downbeats.length);
  });

  it("draws nothing when even the bars would", () => {
    expect(tickPath(evenGrid(4000, 1))).toBe("");
  });
});
