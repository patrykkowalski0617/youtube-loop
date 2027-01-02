import { describe, expect, it } from "vitest";

import { matches, uint, uniqueByTime } from "./streamBytes";

describe("streamBytes", () => {
  it("finds a pattern only where it stands", () => {
    const bytes = Uint8Array.of(1, 2, 3);
    expect(matches(bytes, 1, [2, 3])).toBe(true);
    expect(matches(bytes, 2, [3, 4])).toBe(false);
  });

  it("reads a whole number, the biggest byte first", () => {
    expect(uint(Uint8Array.of(9, 1, 2), 1, 2)).toBe(258);
  });

  it("orders segments and keeps the longest of those at one time", () => {
    const [late, short, long] = [Uint8Array.of(1), Uint8Array.of(2), Uint8Array.of(2, 3)];
    const segments = [
      { time: 5, bytes: late },
      { time: 0, bytes: long },
      { time: 0, bytes: short },
    ];
    expect(uniqueByTime(segments)).toEqual([
      { time: 0, bytes: long },
      { time: 5, bytes: late },
    ]);
  });
});
