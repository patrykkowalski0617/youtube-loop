import { describe, expect, it } from "vitest";

import { dragRange, gripAt, isInRange } from "./segmentRange";

describe("isInRange", () => {
  it.each([
    [1, false],
    [2, true],
    [4, true],
    [5, false],
  ])("counts both edges in: %i", (index, expected) => {
    expect(isInRange({ start: 2, end: 4 }, index)).toBe(expected);
  });
});

describe("gripAt", () => {
  it.each([
    ["before the range", { start: 3, end: 5 }, 1.5, "start"],
    ["after the range", { start: 3, end: 5 }, 7.5, "end"],
    ["the first segment", { start: 3, end: 5 }, 3.9, "start"],
    ["the middle", { start: 3, end: 5 }, 4.1, "move"],
    ["the last segment", { start: 3, end: 5 }, 5.1, "end"],
    ["the left third of a lone segment", { start: 3, end: 3 }, 3.3, "start"],
    ["a lone segment just past its left third", { start: 3, end: 3 }, 3.4, "move"],
    ["a lone segment just before its right third", { start: 3, end: 3 }, 3.6, "move"],
    ["the right third of a lone segment", { start: 3, end: 3 }, 3.7, "end"],
    ["the seam of two segments, left", { start: 3, end: 4 }, 3.9, "move"],
    ["the seam of two segments, right", { start: 3, end: 4 }, 4.1, "move"],
  ])("holds %s", (_name, range, position, expected) => {
    expect(gripAt(range, position)).toBe(expected);
  });
});

describe("dragRange", () => {
  const base = { initialRange: { start: 2, end: 6 }, last: 9, minSpan: 0, maxSpan: Infinity };

  it("keeps the width of a moved range inside the track", () => {
    expect(dragRange({ ...base, grip: "move", offset: 50 }).range).toEqual({ start: 5, end: 9 });
    expect(dragRange({ ...base, grip: "move", offset: -50 }).range).toEqual({ start: 0, end: 4 });
  });

  it("lets an edge reach the other one and no further", () => {
    expect(dragRange({ ...base, grip: "start", offset: 50 }).range).toEqual({ start: 6, end: 6 });
    expect(dragRange({ ...base, grip: "end", offset: -50 }).range).toEqual({ start: 2, end: 2 });
  });

  it("says that the least span is in the way only when there is one", () => {
    const pushed = { ...base, grip: "start", offset: 50 } as const;

    expect(dragRange(pushed).isBlockedByMinSpan).toBe(false);
    expect(dragRange({ ...pushed, minSpan: 2 })).toEqual({
      range: { start: 4, end: 6 },
      isBlockedByMinSpan: true,
    });
  });

  it("holds both edges to the greatest span", () => {
    const limited = { ...base, maxSpan: 5 };

    expect(dragRange({ ...limited, grip: "start", offset: -50 }).range.start).toBe(1);
    expect(dragRange({ ...limited, grip: "end", offset: 50 }).range.end).toBe(7);
  });
});
