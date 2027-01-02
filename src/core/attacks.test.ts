import { describe, expect, it } from "vitest";

import { bursts, TEST_RATE } from "@/testing/signals";

import { attacksOf } from "./attacks";

const TIMES = [0.5, 1, 1.4, 2.2];

describe("attacksOf", () => {
  const attacks = attacksOf(bursts(TIMES, 3), TEST_RATE);

  it("finds every strike within ten milliseconds and nothing else of weight", () => {
    const strong = attacks.filter(({ strength }) => strength > 0.5);
    expect(strong).toHaveLength(TIMES.length);
    strong.forEach(({ time }, i) => {
      expect(Math.abs(time - (TIMES[i] ?? 0))).toBeLessThan(0.01);
    });
  });

  it("rates strength between nothing and one", () => {
    for (const { strength } of attacks) {
      expect(strength).toBeGreaterThan(0);
      expect(strength).toBeLessThanOrEqual(1);
    }
  });

  it("hears no strike in silence", () => {
    expect(attacksOf(new Float32Array(TEST_RATE), TEST_RATE)).toEqual([]);
  });
});
