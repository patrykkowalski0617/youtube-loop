import { expect, it } from "vitest";

import { heardChordState } from "@/components/PackageSurface";
import { classOfChord, type FretPoint, HEARING_VERSION } from "@/core";
import { evenGrid } from "@/testing/songs";

import { barChordChoices } from "./barChordChoices";

const C = 0;
const D_MAJOR = classOfChord({ root: 2, family: "major" });
const C_MAJOR = classOfChord({ root: C, family: "major" });

const point: FretPoint = {
  id: "first",
  time: 0,
  state: heardChordState({ root: C, family: "major", seventh: "none" }, C),
};

it("offers what else was heard in the bar, without the chord that stands there", () => {
  const heard = [C_MAJOR, D_MAJOR];
  const grid = {
    ...evenGrid(8, 1),
    heard: { version: HEARING_VERSION, phrase: 0, rows: [], likely: [heard, heard] },
  };
  const { alsoLikely } = barChordChoices({
    grid,
    points: [point],
    bar: 0,
    part: "whole",
    songKey: "C",
  });
  expect(alsoLikely.map(({ name }) => name)).toEqual(["D"]);
});
