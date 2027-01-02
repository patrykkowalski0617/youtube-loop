import { describe, expect, it } from "vitest";

import { numberOfFrets } from "#components/GuitarFretboard/constants";

import { getGripsPlacement, getMoveGripPlacement } from "./getGripPlacement";

describe("getGripsPlacement", () => {
  it("measures in frets of the neck", () => {
    const { left, width } = getGripsPlacement(7, 5);

    expect(left).toContain(`* 7 / ${numberOfFrets}`);
    expect(width).toContain(`* 5 / ${numberOfFrets}`);
  });
});

describe("getMoveGripPlacement", () => {
  it.each([
    [4, "50%"],
    [5, "40%"],
    [1, "0%"],
  ])("puts the grip on the fret nearest the middle of %i frets", (span, left) => {
    expect(getMoveGripPlacement(span)).toEqual({ left });
  });
});
