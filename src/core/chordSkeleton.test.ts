import { describe, expect, it } from "vitest";

import { classRow, classRows } from "@/testing/songs";

import { chordClassOf } from "./chordClasses";
import { chordSkeleton } from "./chordSkeleton";

const PER_BEAT = 2;
const [C, A_MINOR, G] = ["C:maj", "A:min", "G:maj"].map(chordClassOf) as [number, number, number];
const held = (state: number, slots: number): number[] => new Array<number>(slots).fill(state);

const skeleton = (path: number[], rows = classRows(path)) =>
  chordSkeleton(path, rows, PER_BEAT).map(({ first, end, state }) => [first, end, state]);

describe("chordSkeleton", () => {
  it("joins equal neighbours into runs", () => {
    expect(skeleton([...held(C, 8), ...held(G, 8)])).toEqual([
      [0, 8, C],
      [8, 16, G],
    ]);
  });

  it("drops a chord that only passes by", () => {
    expect(skeleton([...held(C, 8), ...held(G, 2), ...held(C, 6)])).toEqual([[0, 16, C]]);
  });

  it("takes a short relative chord for the longer one, unless it was clear", () => {
    const path = [...held(C, 8), ...held(A_MINOR, 4)];
    const unsure = path.map((state) => {
      const row = classRow(state);
      row[C] = row[A_MINOR] = 0;
      return row;
    });
    expect(skeleton(path, unsure)).toEqual([[0, 12, C]]);
    expect(skeleton(path)).toHaveLength(2);
  });
});
