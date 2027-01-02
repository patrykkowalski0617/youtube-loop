import { describe, expect, it } from "vitest";

import { oddsOf, SONG_DICTIONARY } from "@/testing/songs";

import { beatEvidence } from "./beatEvidence";
import { chordClassOf } from "./chordClasses";

describe("beatEvidence", () => {
  const odds = oddsOf([
    { label: "C:maj", seconds: 1 },
    { label: "A:min", seconds: 1 },
  ]);
  const evidence = beatEvidence([0, 1, 2], odds, SONG_DICTIONARY);

  it("has one entry between every two beats", () => {
    expect(evidence).toHaveLength(2);
  });

  it("scores the chord that sounds at zero and the others below it, within a limit", () => {
    const [first, second] = evidence.map(({ classes }) => classes);
    expect(first?.[chordClassOf("C:maj")]).toBe(0);
    expect(first?.[chordClassOf("A:min")]).toBeLessThan(-1);
    expect(second?.[chordClassOf("A:min")]).toBe(0);
    expect(Math.min(...(first ?? []))).toBe(-8);
  });
});
