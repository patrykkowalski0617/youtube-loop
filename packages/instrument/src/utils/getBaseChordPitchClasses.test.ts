import { describe, expect, it } from "vitest";

import { getBaseChordPitchClasses } from "./getBaseChordPitchClasses";

const sorted = (pitchClasses: Set<number>) => [...pitchClasses].sort((a, b) => a - b);

describe("getBaseChordPitchClasses", () => {
  it("spells the plain triad under the chord", () => {
    expect(sorted(getBaseChordPitchClasses("C", "BaseChord1"))).toEqual([0, 4, 7]);
    expect(sorted(getBaseChordPitchClasses("C", "BaseChord2"))).toEqual([2, 5, 9]);
  });

  it("moves with the key", () => {
    expect(sorted(getBaseChordPitchClasses("D", "BaseChord1"))).toEqual([2, 6, 9]);
  });
});
