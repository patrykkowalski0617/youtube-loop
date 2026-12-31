import { describe, expect, it } from "vitest";

import { arrangeDocked, type DockItem } from "./dockArrangement";

const ROOM = { width: 1200, edge: 16, gap: 8 };

const overlaps = (items: DockItem[], lefts: number[]): boolean =>
  items.some((item, i) =>
    items.some((other, j) => {
      const a = lefts[i] ?? 0;
      const b = lefts[j] ?? 0;
      return i !== j && a < b + other.width && b < a + item.width;
    }),
  );

describe("arrangeDocked", () => {
  it("centres a lone window over its key", () => {
    expect(arrangeDocked([{ centre: 600, width: 400 }], ROOM)).toEqual([400]);
  });

  it("pushes two crowded windows apart to both sides", () => {
    const items = [
      { centre: 620, width: 300 },
      { centre: 580, width: 300 },
    ];
    const [right = 0, left = 0] = arrangeDocked(items, ROOM);
    expect(right - left).toBe(308);
    expect((left + right + 300) / 2).toBe(600);
  });

  it("gives way inwards at the edge of the screen", () => {
    const items = [
      { centre: 100, width: 400 },
      { centre: 250, width: 350 },
      { centre: 300, width: 300 },
    ];
    const lefts = arrangeDocked(items, ROOM);
    expect(lefts[0]).toBe(16);
    expect(overlaps(items, lefts)).toBe(false);
  });

  it("lets them overlap when the screen cannot hold them all", () => {
    const items = [
      { centre: 300, width: 700 },
      { centre: 900, width: 700 },
    ];
    expect(arrangeDocked(items, ROOM)).toEqual([16, 484]);
  });
});
