import { describe, expect, it } from "vitest";

import { getPlatePath } from "./getPlatePath";

const PLATE = {
  puckSlots: [] as number[],
  left: 0,
  right: 400,
  cell: 40,
  centre: 50,
  halfHeight: 10,
  radius: 15,
  fillet: 5,
};

const arcsIn = (path: string) => path.match(/A /g)?.length ?? 0;
const ARCS_PER_PUCK = 6;
const ROUND_ENDS = 2;

describe("getPlatePath", () => {
  it("is a plain bar with round ends when no puck lies on it", () => {
    expect(getPlatePath(PLATE)).toBe(
      "M 10 40 L 390 40 A 10 10 0 0 1 390 60 L 10 60 A 10 10 0 0 1 10 40 Z",
    );
  });

  it("swells above and below around every puck", () => {
    const path = getPlatePath({ ...PLATE, puckSlots: [2, 5] });

    expect(arcsIn(path)).toBe(ROUND_ENDS + 2 * ARCS_PER_PUCK);
  });

  it("swells symmetrically about the middle of the puck's cell", () => {
    const path = getPlatePath({ ...PLATE, puckSlots: [2] });
    const crests = [...path.matchAll(/A 15 15 0 0 1 ([\d.]+) ([\d.]+)/g)];

    expect(crests.map(([, x]) => Number(x)).sort((a, b) => a - b)).toEqual([90.08, 109.92]);
    expect(crests.map(([, , y]) => Number(y))).toEqual([38.75, 61.25]);
  });

  it("covers only the stretch it was given", () => {
    const path = getPlatePath({ ...PLATE, from: 80, to: 200 });

    expect(path.startsWith("M 90 40 L 190 40")).toBe(true);
  });

  it("closes around the pucks at its ends instead of running on", () => {
    const path = getPlatePath({ ...PLATE, ends: [1, 6] });

    expect(path.startsWith("M 45 50")).toBe(true);
    expect(path).toContain("275 50");
    expect(path.endsWith("45 50 Z")).toBe(true);
  });
});
