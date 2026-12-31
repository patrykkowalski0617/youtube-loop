import { describe, expect, it } from "vitest";

import { paletteOverrideVars, paletteVars } from "./paletteVars";

const PALETTE = {
  instrument: "hsl(38, 100%, 56%)",
  wood: { base: "hsl(32, 16%, 33%)", headstockFade: "hsla(26, 14%, 6%, 0)" },
} as const;

describe("paletteVars", () => {
  it("turns every colour into a variable that falls back to it", () => {
    expect(paletteVars(PALETTE)).toEqual({
      instrument: "var(--fretboard-instrument, hsl(38, 100%, 56%))",
      wood: {
        base: "var(--fretboard-wood-base, hsl(32, 16%, 33%))",
        headstockFade:
          "var(--fretboard-wood-headstock-fade, hsla(26, 14%, 6%, 0))",
      },
    });
  });
});

describe("paletteOverrideVars", () => {
  it("names a variable for each colour given and none for the rest", () => {
    expect(
      paletteOverrideVars({
        instrument: "blue",
        wood: { headstockFade: "transparent" },
      }),
    ).toEqual({
      "--fretboard-instrument": "blue",
      "--fretboard-wood-headstock-fade": "transparent",
    });
  });

  it("skips a group that is left out", () => {
    expect(paletteOverrideVars({ wood: undefined })).toEqual({});
  });
});
