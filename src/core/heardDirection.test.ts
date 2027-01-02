import { describe, expect, it } from "vitest";

import { heardDirection } from "./heardDirection";

const dot = (a: number[], b: number[]): number =>
  heardDirection(Float64Array.from(a)).reduce(
    (sum, value, i) => sum + value * (heardDirection(Float64Array.from(b))[i] ?? 0),
    0,
  );

describe("heardDirection", () => {
  it("compares what is heard whatever its level: one for the same, little for another", () => {
    expect(dot([0, -6, -6], [0, -6, -6])).toBeCloseTo(1);
    expect(dot([0, -6, -6], [-3, -9, -9])).toBeCloseTo(1);
    expect(dot([0, -6, -6], [-6, 0, -6])).toBeLessThan(0.2);
  });
});
