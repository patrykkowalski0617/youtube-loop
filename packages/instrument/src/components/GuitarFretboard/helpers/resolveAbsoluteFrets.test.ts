import { describe, expect, it } from "vitest";

import type { FretboardCoordinate } from "#data";

import { resolveAbsoluteFrets } from "./resolveAbsoluteFrets";

interface Item {
  id: string;
  coords: FretboardCoordinate[];
  base: number;
}

const item: Item = {
  id: "x",
  coords: [
    [0, 0],
    [1, 2],
  ],
  base: 3,
};

const resolve = (
  items: Item[],
  absoluteOffset: number,
  octaveOffsets: number[],
  fretMin: number,
  fretMax: number,
) =>
  resolveAbsoluteFrets<Item>(
    items,
    (i) => i.coords,
    (i, coords) => ({ ...i, coords }),
    (i) => i.base,
    absoluteOffset,
    octaveOffsets,
    fretMin,
    fretMax,
  );

describe("resolveAbsoluteFrets()", () => {
  it("should shift frets by base fret plus octave offset", () => {
    const result = resolve([item], 0, [0, 12], 0, 24);
    expect(result).toHaveLength(2);
    expect(result[0]?.coords).toEqual([
      [0, 3],
      [1, 5],
    ]);
    expect(result[1]?.coords).toEqual([
      [0, 15],
      [1, 17],
    ]);
  });

  it("should leave string indices untouched", () => {
    const result = resolve([item], 0, [0], 0, 24);
    expect(result[0]?.coords.map(([s]) => s)).toEqual([0, 1]);
  });

  it("should add the absolute offset to the base fret", () => {
    const result = resolve([item], 2, [0], 0, 24);
    expect(result[0]?.coords).toEqual([
      [0, 5],
      [1, 7],
    ]);
  });

  it("should drop octaves whose base fret falls below the minimum", () => {
    const result = resolve([item], 0, [-12, 0], 0, 24);
    expect(result).toHaveLength(1);
    expect(result[0]?.coords).toEqual([
      [0, 3],
      [1, 5],
    ]);
  });

  it("should drop octaves whose base fret exceeds the maximum", () => {
    const result = resolve([item], 0, [0, 24], 0, 24);
    expect(result).toHaveLength(1);
    expect(result[0]?.coords).toEqual([
      [0, 3],
      [1, 5],
    ]);
  });

  it("should preserve other item fields", () => {
    const result = resolve([item], 0, [0], 0, 24);
    expect(result[0]?.id).toBe("x");
  });
});
