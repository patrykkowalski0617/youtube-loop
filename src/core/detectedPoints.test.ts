import { describe, expect, it } from "vitest";

import {
  HEARING_VERSION,
  isCorrected,
  isHeardBefore,
  withDetectedPoints,
  withoutRepeats,
} from "./detectedPoints";
import { type FretboardState } from "./types";

const stateOf = (baseChordKey: string): FretboardState => ({
  musicKey: "C",
  baseChordKey,
  mode: "ionian",
  shape: null,
  range: null,
});
const heard = (time: number, chord: string) => ({ time, state: stateOf(chord) });
const own = (id: string, time: number) => ({
  id,
  time,
  state: { ...stateOf("E"), range: { start: 1, end: 5 } },
});

describe("withDetectedPoints", () => {
  it("replaces what was heard before, but never the user's own points", () => {
    const before = withDetectedPoints([own("mine", 4)], [heard(0, "C"), heard(2, "F")]);
    const after = withDetectedPoints(before, [heard(1, "G")]);
    expect(after.map(({ time }) => time)).toEqual([1, 4]);
    expect(after[1]?.id).toBe("mine");
  });

  it("keeps a heard point that the user changed", () => {
    const [first] = withDetectedPoints([], [heard(0, "C")]);
    const changed = { ...first, id: first?.id ?? "", time: 0, state: stateOf("A") };
    expect(isCorrected(changed)).toBe(true);
    expect(withDetectedPoints([changed], [heard(0, "C"), heard(2, "F")])[0]).toEqual(changed);
  });

  it("does not put a chord right next to one of the user's", () => {
    expect(withDetectedPoints([own("mine", 4)], [heard(4.1, "C")])).toHaveLength(1);
  });

  it("carries the notes that were heard", () => {
    const [point] = withDetectedPoints([], [{ ...heard(0, "C"), heard: [1, 2] }]);
    expect(point?.heard).toEqual([1, 2]);
  });
});

describe("withoutRepeats", () => {
  it("drops a chord equal to the one before", () => {
    const list = [heard(0, "C"), heard(1, "C"), heard(2, "F"), heard(3, "C")];
    expect(withoutRepeats(list).map(({ time }) => time)).toEqual([0, 2, 3]);
  });
});

describe("isHeardBefore", () => {
  const points = withDetectedPoints([], [heard(0, "C")]);
  const gridOf = (version: number) => ({
    beats: [0, 1],
    downbeats: [0],
    heard: { version, phrase: 0, rows: [] },
  });

  it("tells a song heard by an older version", () => {
    expect(isHeardBefore(gridOf(HEARING_VERSION - 1), points)).toBe(true);
    expect(isHeardBefore(gridOf(HEARING_VERSION), points)).toBe(false);
    expect(isHeardBefore(gridOf(HEARING_VERSION - 1), [own("mine", 0)])).toBe(false);
  });
});
