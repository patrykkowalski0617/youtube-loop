import { describe, expect, it } from "vitest";

import { BOUNDARY_TONE, isBoundaryTone } from "./runTones";

describe("the boundary tone of a chord's colour", () => {
  it("keeps the first chord's boundary in the start colour family", () => {
    expect(BOUNDARY_TONE.chordA).toBe("chordABoundary");
  });

  it("keeps the second chord's boundary in the target colour family", () => {
    expect(BOUNDARY_TONE.chordB).toBe("chordBBoundary");
  });
});

describe("telling a boundary tone from a plain one", () => {
  it("calls both chords' boundary tones boundaries", () => {
    expect(isBoundaryTone("chordABoundary")).toBe(true);
    expect(isBoundaryTone("chordBBoundary")).toBe(true);
  });

  it("calls the tones of the notes in between plain", () => {
    expect(isBoundaryTone("chordA")).toBe(false);
    expect(isBoundaryTone("chordB")).toBe(false);
  });
});
