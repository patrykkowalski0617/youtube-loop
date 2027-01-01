import { describe, expect, it } from "vitest";

import { proposeTargets } from "./targetProposal";

const chord = (baseChordKey: string): { musicKey: string; baseChordKey: string } => ({
  musicKey: "C",
  baseChordKey,
});

const ONE = chord("BaseChord1");
const FIVE = chord("BaseChord5");
const THIRD = 1;
const SEVENTH = 3;
const B_PITCH = 11;

describe("proposeTargets", () => {
  it("names the third alone when nothing argues for a second note", () => {
    expect(proposeTargets({ chord: ONE, previous: null, next: null })).toEqual([THIRD]);
  });

  it("adds the seventh of a dominant that resolves to the tonic", () => {
    const targets = proposeTargets({ chord: FIVE, previous: ONE, next: ONE });
    expect(targets).toEqual([THIRD, SEVENTH]);
  });

  it("lets what is heard in the track decide between the notes", () => {
    const heard = Array.from({ length: 12 }, (_, pitch) => (pitch === B_PITCH ? 100 : 0));
    const targets = proposeTargets({ chord: ONE, previous: null, next: null, heard });
    expect(targets).toEqual([SEVENTH]);
  });

  it("hands out one array for one answer, so a board is not drawn again for it", () => {
    const context = { chord: FIVE, previous: ONE, next: ONE };
    expect(proposeTargets(context)).toBe(proposeTargets({ ...context }));
  });
});
