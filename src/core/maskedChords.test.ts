import { describe, expect, it } from "vitest";

import { CHORD_CLASSES } from "./chordClasses";
import { withMaskedChords } from "./maskedChords";

const E = 4;
const A = 9;
const D = 2;
const B_MINOR = 23;
const BARS = { phase: 0, perBar: 4, perBeat: 1 };
const HALF = 2;
const PASSES = 12;
const FAR = -8;

const row = (top: number, near?: number): Float64Array => {
  const scores = new Float64Array(CHORD_CLASSES).fill(FAR);
  scores[top] = 0;
  if (near !== undefined) scores[near] = -1;
  return scores;
};

const halves = (chords: Float64Array[]): Float64Array[] =>
  chords.flatMap((chord) => Array.from({ length: HALF }, () => chord));

const song = (pass: (i: number) => Float64Array[]): Float64Array[] =>
  Array.from({ length: PASSES }, (_, i) => halves(pass(i))).flat();

const tops = (rows: Float64Array[]): number[] => rows.map((r) => r.indexOf(Math.max(...r)));

describe("withMaskedChords", () => {
  it("brings back a chord heard again and again in one place of the loop", () => {
    const heard = song((i) => [
      row(E),
      i % 3 === 0 ? row(B_MINOR, E) : row(E, B_MINOR),
      row(A),
      row(A),
    ]);
    const shown = tops(withMaskedChords(heard, heard, BARS));
    const loop = [E, E, B_MINOR, B_MINOR, A, A, A, A];
    expect(shown).toEqual(Array.from({ length: PASSES }, () => loop).flat());
  });

  it("leaves a chord heard once as it was", () => {
    const heard = song((i) => [row(E), i === 1 ? row(B_MINOR, E) : row(E), row(A), row(A)]);
    expect(withMaskedChords(heard, heard, BARS)).toBe(heard);
  });

  it("does not mix parts of the song that play different loops", () => {
    const heard = song((i) =>
      i < PASSES / 2
        ? [row(E), row(E, B_MINOR), row(A), row(A)]
        : [row(E), row(B_MINOR, E), row(D), row(D)],
    );
    expect(withMaskedChords(heard, heard, BARS)).toBe(heard);
  });
});
