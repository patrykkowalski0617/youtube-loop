import { describe, expect, it } from "vitest";

import { clampReps, freshReps, rampPasses } from "./reps";
import { defaultVideoSettings } from "./settings";

const RAMP = { start: 0.65, target: 1, step: 0.05 };

describe("rampPasses", () => {
  it("counts the passes from a speed to the target, both included", () => {
    expect(rampPasses(0.65, RAMP)).toBe(8);
    expect(rampPasses(0.9, RAMP)).toBe(3);
    expect(rampPasses(1, RAMP)).toBe(1);
  });
});

describe("freshReps", () => {
  it("takes the set count", () => {
    expect(freshReps(defaultVideoSettings(), 1)).toBe(3);
  });

  it("takes as many as the ramp needs while it runs", () => {
    const settings = { ...defaultVideoSettings(), speedEnabled: true };
    expect(freshReps(settings, settings.speedStart)).toBe(8);
  });
});

describe("clampReps", () => {
  it("keeps a whole number in range", () => {
    expect(clampReps(-2)).toBe(1);
    expect(clampReps(4.6)).toBe(5);
    expect(clampReps(500)).toBe(99);
  });
});
