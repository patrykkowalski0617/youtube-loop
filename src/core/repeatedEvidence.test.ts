import { describe, expect, it } from "vitest";

import { placeOfLargest } from "@/testing/signals";
import { classRow, classRows, evenTimes } from "@/testing/songs";

import { withRepeatedEvidence } from "./repeatedEvidence";

const PER_BAR = 4;
const LOOP = [0, 9, 5, 7];
const UNCLEAR_SLOT = 41;

const song = evenTimes(24, 1).flatMap((bar) => new Array<number>(PER_BAR).fill(LOOP[bar % 4] ?? 0));

describe("withRepeatedEvidence", () => {
  it("settles an unclear moment by the same place in the other repeats", () => {
    const rows = classRows(song);
    const truth = song[UNCLEAR_SLOT] ?? 0;
    const unclear = classRow(truth, 0.5);
    unclear[3] = 0.2;
    rows[UNCLEAR_SLOT] = unclear;
    expect(placeOfLargest(unclear)).toBe(3);
    const settled = withRepeatedEvidence(rows, PER_BAR);
    expect(settled.map((row) => placeOfLargest(row))).toEqual(song);
  });

  it("leaves a song without repeats as it is", () => {
    const rows = classRows([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(withRepeatedEvidence(rows, PER_BAR)).toEqual(rows);
  });
});
