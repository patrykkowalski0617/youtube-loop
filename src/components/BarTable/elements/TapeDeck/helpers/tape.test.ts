import { describe, expect, it } from "vitest";

import { POSTS, TAPE_HEIGHT } from "./face";
import { EMPTY_PACK, packRadius, tapeLine } from "./tape";

const area = (radius: number): number => radius ** 2;

const FULL_PACK = 70;

describe("packRadius", () => {
  it("goes from an empty reel to a full one", () => {
    expect(packRadius(0)).toBeCloseTo(EMPTY_PACK);
    expect(packRadius(1)).toBeCloseTo(FULL_PACK);
  });

  it("keeps the same amount of tape on both reels together", () => {
    const whole = area(EMPTY_PACK) + area(FULL_PACK);
    for (const share of [0.2, 0.5, 0.9])
      expect(area(packRadius(share)) + area(packRadius(1 - share))).toBeCloseTo(whole);
  });

  it("stays within the reel when the share is out of range", () => {
    expect(packRadius(-1)).toBeCloseTo(EMPTY_PACK);
    expect(packRadius(2)).toBeCloseTo(FULL_PACK);
  });
});

describe("tapeLine", () => {
  it("runs level past the heads, whatever is wound on the reels", () => {
    for (const [left, right] of [
      [FULL_PACK, EMPTY_PACK],
      [EMPTY_PACK, FULL_PACK],
    ] as const)
      expect(tapeLine(left, right)).toContain(
        `${POSTS.left.x} ${TAPE_HEIGHT}L${POSTS.right.x} ${TAPE_HEIGHT}`,
      );
  });
});
