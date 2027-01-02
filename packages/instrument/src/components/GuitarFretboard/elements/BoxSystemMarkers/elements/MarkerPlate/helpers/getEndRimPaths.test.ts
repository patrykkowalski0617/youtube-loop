import { describe, expect, it } from "vitest";

import { getEndRimPaths } from "./getEndRimPaths";

describe("getEndRimPaths", () => {
  it("draws the two round ends of the plate, each bulging outwards", () => {
    const paths = getEndRimPaths({ left: 0, right: 200, centre: 20, halfHeight: 10, inset: 2 });

    expect(paths).toEqual(["M 10 12 A 8 8 0 0 0 10 28", "M 190 12 A 8 8 0 0 1 190 28"]);
  });
});
