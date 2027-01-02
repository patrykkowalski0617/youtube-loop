import { describe, expect, it } from "vitest";

import { REEL_RADIUS } from "./face";
import { PIERCED_REEL_SHAPE, REEL_BOX, REEL_SHAPE } from "./reelShape";

const WINDOWS = 6;
const pathsIn = (shape: string): string[] => shape.split("Z").filter(Boolean);
const numbersIn = (shape: string): number[] => shape.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];

describe("the reel", () => {
  it("is a disc with six windows, all closed", () => {
    expect(pathsIn(REEL_SHAPE)).toHaveLength(1 + WINDOWS);
    expect(REEL_SHAPE.endsWith("Z")).toBe(true);
  });

  it("gets two more holes when it is pierced", () => {
    expect(PIERCED_REEL_SHAPE.startsWith(REEL_SHAPE)).toBe(true);
    expect(pathsIn(PIERCED_REEL_SHAPE)).toHaveLength(1 + WINDOWS + 2);
  });

  it("fits in the box it is drawn in", () => {
    expect(numbersIn(REEL_SHAPE).every((value) => Math.abs(value) <= REEL_RADIUS)).toBe(true);
    expect(REEL_BOX).toBe([-76, -76, 152, 152].join());
  });
});
