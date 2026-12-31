import { describe, expect, it } from "vitest";

import { IONIAN_ACTIVE_INDICES } from "#components/ChordDial/constants";

import { chipSlots } from "./chipSlots";

const [firstSlot, secondSlot] = IONIAN_ACTIVE_INDICES;

const outerLabels = Object.fromEntries(
  IONIAN_ACTIVE_INDICES.map((slot) => [slot, `in-key ${slot}`]),
);

const farLabels = { [secondSlot]: "borrowed" };

describe("chipSlots", () => {
  it("shows the chords of the tonality when the switch is off", () => {
    const slots = chipSlots(outerLabels, farLabels, false);

    expect(slots).toHaveLength(IONIAN_ACTIVE_INDICES.length);
    expect(slots.every(({ isBorrowed }) => !isBorrowed)).toBe(true);
    expect(slots[1].label).toBe(`in-key ${secondSlot}`);
  });

  it("replaces a chord that has a borrowed counterpart", () => {
    const slots = chipSlots(outerLabels, farLabels, true);

    expect(slots[1]).toEqual({
      slot: secondSlot,
      label: "borrowed",
      isBorrowed: true,
    });
  });

  it("keeps the chord of the tonality where there is nothing to borrow", () => {
    const slots = chipSlots(outerLabels, farLabels, true);

    expect(slots).toHaveLength(IONIAN_ACTIVE_INDICES.length);
    expect(slots[0]).toEqual({
      slot: firstSlot,
      label: `in-key ${firstSlot}`,
      isBorrowed: false,
    });
  });

  it("leaves out a slot no ring gives a label", () => {
    const slots = chipSlots({ [firstSlot]: "only one" }, {}, false);

    expect(slots).toEqual([
      { slot: firstSlot, label: "only one", isBorrowed: false },
    ]);
  });
});
