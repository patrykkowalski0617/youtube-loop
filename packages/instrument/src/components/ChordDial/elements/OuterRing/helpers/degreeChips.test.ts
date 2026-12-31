import { describe, expect, it } from "vitest";

import { type ChordDegree, getChordDegrees } from "#utils";

import type { ChipSlot } from "./chipSlots";
import { degreeChips } from "./degreeChips";

const chips: ChipSlot[] = [0, 2, 4, 5, 7, 9, 11].map((slot) => ({
  slot,
  label: `chord ${slot}`,
  isBorrowed: false,
}));

const ringOf = (key: Parameters<typeof getChordDegrees>[0]) =>
  new Map<number, ChordDegree>(
    getChordDegrees(key).map((degree) => [degree.physicalIndex, degree]),
  );

describe("degreeChips", () => {
  it("leaves the chords alone when no chord is being shown", () => {
    const shown = degreeChips(chips, new Map());

    expect(shown.map(({ label }) => label)).toEqual(
      chips.map(({ label }) => label),
    );
    expect(shown.every(({ degree }) => degree === null)).toBe(true);
  });

  it("relabels every chip with a degree of the chord", () => {
    const shown = degreeChips(chips, ringOf("BaseChord1"));

    expect(shown.map(({ label }) => label)).toEqual([
      "1",
      "9",
      "3",
      "11",
      "5",
      "13",
      "7",
    ]);
  });

  it("keeps a chip's identity when it slides to an altered degree", () => {
    const shown = degreeChips(chips, ringOf("BaseChord1_7"));
    const seventh = shown.find(({ id }) => id === 11);

    expect(seventh?.label).toBe("b7");
    expect(seventh?.slot).toBe(10);
    expect(shown.filter((chip) => chip.slot !== chip.id)).toHaveLength(1);
  });
});
