import { describe, expect, it } from "vitest";

import { bursts, TEST_RATE } from "@/testing/signals";

import { attackRefiner } from "./attackTime";

describe("attackRefiner", () => {
  const refined = attackRefiner(bursts([0.5], 1), TEST_RATE);

  it.each([0.485, 0.5, 0.515])("moves a rough %f s to where the sound starts", (rough) => {
    expect(Math.abs(refined(rough) - 0.5)).toBeLessThan(0.003);
  });

  it("never answers with a time before the recording", () => {
    expect(refined(0)).toBeGreaterThanOrEqual(0);
  });
});
