import { describe, expect, it } from "vitest";

import { type FretboardState, type FretPoint } from "@/core";

import { targetsFor } from "./targetsFor";

const point = (id: string, time: number, baseChordKey: string): FretPoint => ({
  id,
  time,
  state: { musicKey: "C", baseChordKey, mode: "ionian", shape: null, range: null },
});

const ONE = point("one", 10, "BaseChord1");
const FIVE = point("five", 20, "BaseChord5");
const POINTS = [ONE, FIVE];
const LOOP = { start: 10, end: 30 };

describe("targetsFor", () => {
  it("keeps the notes chosen by hand", () => {
    const state = {
      ...point("five", 20, "BaseChord5").state,
      targetNoteIndices: [2],
    } as FretboardState;
    expect(targetsFor(POINTS, FIVE, state, null)).toEqual([2]);
  });

  it("hears the first chord of a loop as the one that follows the last", () => {
    const open = targetsFor(POINTS, FIVE, FIVE.state, null);
    const looped = targetsFor(POINTS, FIVE, FIVE.state, LOOP);
    expect(open).toHaveLength(1);
    expect(looped).toHaveLength(2);
  });
});
