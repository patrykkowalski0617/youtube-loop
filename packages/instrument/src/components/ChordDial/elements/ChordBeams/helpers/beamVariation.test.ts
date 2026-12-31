import { describe, expect, it } from "vitest";

import { beamVariation } from "./beamVariation";

const SLOTS = [0, 2, 4, 5, 7, 9, 11];

describe("beamVariation", () => {
  it("gives the same lamp the same character every render", () => {
    expect(beamVariation(4)).toEqual(beamVariation(4));
  });

  it("gives no two lamps the same character", () => {
    const characters = SLOTS.map((slot) =>
      JSON.stringify(beamVariation(slot)),
    );

    expect(new Set(characters).size).toBe(SLOTS.length);
  });

  it("keeps every lamp dim enough not to take over", () => {
    for (const slot of SLOTS) {
      expect(beamVariation(slot).intensity).toBeLessThanOrEqual(1);
      expect(beamVariation(slot).intensity).toBeGreaterThan(0.5);
    }
  });

  it("keeps every lamp close to its nominal width", () => {
    for (const slot of SLOTS) {
      expect(beamVariation(slot).spread).toBeGreaterThan(0.5);
      expect(beamVariation(slot).spread).toBeLessThan(1.5);
    }
  });
});
