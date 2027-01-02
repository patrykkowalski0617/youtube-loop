import { describe, expect, it } from "vitest";

import { CHORD_CLASSES } from "./chordClasses";
import { likelyChords, likelyInBar } from "./likelyChords";

const [C, D, E, F] = [0, 2, 4, 5];
const QUIET = -8;
const GRID = { beats: [0, 1, 2, 3, 4, 5, 6, 7, 8], downbeats: [0, 4] };

const beatWith = (scores: Record<number, number>) => {
  const classes = new Float64Array(CHORD_CLASSES).fill(QUIET);
  for (const [state, score] of Object.entries(scores)) classes[Number(state)] = score;
  return { classes };
};

const repeated = (count: number, scores: Record<number, number>) =>
  Array.from({ length: count }, () => beatWith(scores));

describe("likelyChords", () => {
  const evidence = [
    ...repeated(2, { [C]: 0, [E]: -1 }),
    ...repeated(2, { [D]: 0, [F]: -2 }),
    ...repeated(4, { [E]: 0, [F]: -3, [D]: -4 }),
  ];

  it("ranks the chords heard in each half of a bar", () => {
    const likely = likelyChords(GRID, evidence, new Set());
    expect(likely).toHaveLength(4);
    expect(likely[0]?.slice(0, 2)).toEqual([C, E]);
    expect(likely[1]?.slice(0, 2)).toEqual([D, F]);
  });

  it("prefers a chord the song already uses when two fit almost equally", () => {
    const likely = likelyChords(GRID, evidence, new Set([D]));
    expect(likely[2]?.slice(0, 3)).toEqual([E, D, F]);
  });

  it("joins both halves of a whole bar without repeating a chord", () => {
    const likely = likelyChords(GRID, evidence, new Set());
    expect(likelyInBar(likely, 0, [0, 1]).slice(0, 4)).toEqual([C, D, E, F]);
    expect(new Set(likelyInBar(likely, 1, [0, 1])).size).toBe(
      likelyInBar(likely, 1, [0, 1]).length,
    );
    expect(likelyInBar([], 0, [0])).toEqual([]);
  });
});
