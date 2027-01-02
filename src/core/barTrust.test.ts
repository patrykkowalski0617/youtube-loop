import { describe, expect, it } from "vitest";

import { classRows, evenTimes } from "@/testing/songs";

import { barTrust, placeInBar } from "./barTrust";

const BARS = { phase: 0, perBar: 8, perBeat: 2 };

const songOf = (chordSlots: number, count: number, lead = 0): Float64Array[] => {
  const states = evenTimes(count, 1).flatMap((i) =>
    new Array<number>(chordSlots + (i === 0 ? lead : 0)).fill(i % 5),
  );
  return classRows(states);
};

describe("placeInBar", () => {
  it("counts from the start of the bar, also before the first one", () => {
    const bars = { ...BARS, phase: 3 };
    expect([3, 4, 11, 2].map((slot) => placeInBar(slot, bars))).toEqual([0, 1, 0, 7]);
  });
});

describe("barTrust", () => {
  it("trusts bars when the chords change with them", () => {
    expect(barTrust(songOf(8, 12), BARS)).toBe(1);
  });

  it("does not when the chords change beside them", () => {
    expect(barTrust(songOf(8, 12, 3), BARS)).toBe(0);
  });

  it("trusts bars when there are too few changes to tell", () => {
    expect(barTrust(songOf(8, 3, 3), BARS)).toBe(1);
  });
});
