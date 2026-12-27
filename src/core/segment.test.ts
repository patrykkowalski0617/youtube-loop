import { describe, expect, it } from "vitest";

import { followingSegment } from "./segment";

const DURATION = 100;

describe("followingSegment", () => {
  it("starts a second before the end and reaches five seconds past it", () => {
    expect(followingSegment(20, DURATION)).toEqual({ start: 19, end: 25 });
  });

  it("never starts before the video does", () => {
    expect(followingSegment(0.5, DURATION)).toEqual({ start: 0, end: 5.5 });
  });

  it("stops at the end of the video", () => {
    expect(followingSegment(98, DURATION)).toEqual({ start: 97, end: DURATION });
  });

  it("does not limit a video of unknown length", () => {
    expect(followingSegment(98, Number.NaN)).toEqual({ start: 97, end: 103 });
    expect(followingSegment(98, Number.POSITIVE_INFINITY)).toEqual({ start: 97, end: 103 });
  });

  it("has nothing to follow without an end or past the last second", () => {
    expect(followingSegment(null, DURATION)).toBeNull();
    expect(followingSegment(DURATION, DURATION)).toBeNull();
  });
});
