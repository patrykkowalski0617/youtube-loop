import { describe, expect, it } from "vitest";

import { classRows, evenTimes } from "@/testing/songs";

import { loopWeights } from "./loopEvidence";

const PER_BAR = 4;
const LOOP = [0, 9, 5, 7];

const loopSong = (bars: number): number[] =>
  evenTimes(bars, 1).flatMap((bar) => new Array<number>(PER_BAR).fill(LOOP[bar % 4] ?? 0));

describe("loopWeights", () => {
  const weightAt = loopWeights(classRows(loopSong(24)), PER_BAR);

  it("ties bars that are a whole loop apart", () => {
    expect(weightAt(4 * PER_BAR)(10)).toBeGreaterThan(1);
  });

  it("does not tie bars that play other chords", () => {
    expect(weightAt(PER_BAR)(10)).toBe(0);
  });

  it("does not call a loop what is heard for only a few bars", () => {
    expect(weightAt(16 * PER_BAR)(0)).toBe(0);
  });
});
