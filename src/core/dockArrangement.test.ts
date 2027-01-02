import { describe, expect, it } from "vitest";

import { arrangeDocked, type DockItem, yieldingToFit } from "./dockArrangement";

const ROOM = { width: 1200, height: 700, edge: 16, gap: 8 };
const HEIGHT = 200;

const item = (centre: number, width: number, height = HEIGHT): DockItem => ({
  centre,
  width,
  height,
});

const leftsOf = (items: DockItem[]): number[] => arrangeDocked(items, ROOM).map((s) => s.left);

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
    expect(leftsOf([item(600, 400)])).toEqual([400]);
  });

  it("pushes two crowded windows apart to both sides", () => {
    const items = [item(620, 300), item(580, 300)];
    const [right = 0, left = 0] = leftsOf(items);
    expect(right - left).toBe(308);
    expect((left + right + 300) / 2).toBe(600);
  });

  it("gives way inwards at the edge of the screen", () => {
    const items = [item(100, 400), item(250, 350), item(300, 300)];
    const lefts = leftsOf(items);
    expect(lefts[0]).toBe(16);
    expect(overlaps(items, lefts)).toBe(false);
  });

  it("puts what does not fit beside on top, resting on what is under it", () => {
    const items = [item(300, 700, 300), item(900, 700)];
    expect(arrangeDocked(items, ROOM)).toEqual([
      { left: 16, lift: 0 },
      { left: 484, lift: 308 },
    ]);
  });

  it("keeps a raised window on the screen", () => {
    const items = [item(300, 700, 600), item(900, 700)];
    expect(arrangeDocked(items, ROOM)[1]?.lift).toBe(ROOM.height - HEIGHT);
  });
});

describe("yieldingToFit", () => {
  const items = ["keep", "wheel"].map((id) => ({ id, centre: 500, width: 600, height: 300 }));
  const room = { width: 1000, edge: 16, gap: 8, height: 700 };

  it("gives nothing up while the windows can be stacked", () => {
    expect(yieldingToFit(items, room, ["wheel", "keep"])).toEqual([]);
  });

  it("gives windows up in the stated order until the rest fit", () => {
    expect(yieldingToFit(items, { ...room, height: 400 }, ["wheel", "keep"])).toEqual(["wheel"]);
    expect(yieldingToFit(items, { ...room, height: 200 }, ["wheel", "keep"])).toEqual([
      "wheel",
      "keep",
    ]);
  });
});
