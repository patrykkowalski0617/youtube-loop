import { describe, expect, it } from "vitest";

import { FACE, POSTS, REELS, ROLLERS, SIDES } from "./face";

describe("the face of the tape deck", () => {
  it.each([
    ["reels", REELS],
    ["rollers", ROLLERS],
    ["posts", POSTS],
  ])("has its %s in the same place on both sides", (_name, { left, right }) => {
    expect(right).toEqual({ ...left, x: FACE.width - left.x });
  });

  it("keeps the two reels apart and on the face", () => {
    const { left, right } = REELS;
    expect(right.x - left.x).toBeGreaterThan(left.radius + right.radius);
    for (const side of SIDES) expect(REELS[side].y - REELS[side].radius).toBeGreaterThan(0);
  });
});
