import { describe, expect, it } from "vitest";

import { calmStep } from "./calmStep";

const STEPS = 200;

const run = (from: number, target: number): number[] =>
  Array.from({ length: STEPS }).reduce<number[]>(
    (shown) => [...shown, calmStep(shown.at(-1) ?? from, target)],
    [from],
  );

const steps = (shown: number[]): number[] =>
  shown.slice(1).map((value, i) => value - (shown[i] ?? 0));

describe("calmStep", () => {
  it("never hurries after a sudden jump", () => {
    expect(Math.max(...steps(run(0, 0.4)))).toBeLessThan(0.0101);
  });

  it("keeps moving while nothing new is reported, without running away", () => {
    const shown = run(0.4, 0.4);
    expect(Math.min(...steps(shown))).toBeGreaterThan(0);
    expect(shown.at(-1)).toBeLessThan(0.65);
  });

  it("never goes back and never says it is done too early", () => {
    expect(calmStep(0.7, 0.4)).toBe(0.7);
    expect(run(0.95, 1).at(-1)).toBeLessThan(1);
  });
});
