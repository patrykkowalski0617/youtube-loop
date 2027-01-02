import { describe, expect, it } from "vitest";

import { startsDrag, swapsPlaces } from "./swap";

describe("dragging an instrument", () => {
  it("starts only on a mostly vertical pull", () => {
    expect(startsDrag(2, 30)).toBe(true);
    expect(startsDrag(40, 30)).toBe(false);
    expect(startsDrag(0, 6)).toBe(false);
  });

  it("swaps only when pulled far enough towards the other one", () => {
    expect(swapsPlaces("top", 80)).toBe(true);
    expect(swapsPlaces("top", -80)).toBe(false);
    expect(swapsPlaces("bottom", -80)).toBe(true);
    expect(swapsPlaces("bottom", -20)).toBe(false);
  });
});
