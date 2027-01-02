import { describe, expect, it } from "vitest";

import { mod12 } from "./mod12";

describe("mod12", () => {
  it.each([
    [0, 0],
    [11, 11],
    [12, 0],
    [25, 1],
    [-1, 11],
    [-13, 11],
  ])("brings %i into the octave", (semitones, pitchClass) => {
    expect(mod12(semitones)).toBe(pitchClass);
  });
});
