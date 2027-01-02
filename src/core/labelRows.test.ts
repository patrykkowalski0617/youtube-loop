import { describe, expect, it } from "vitest";

import { labelRows } from "./labelRows";

const at = (center: number, width = 20) => ({ center, width });

describe("labelRows", () => {
  it("keeps labels that fit on one row", () => {
    expect(labelRows([at(10), at(40), at(70)], 3)).toEqual([0, 0, 0]);
  });

  it("moves a label that would overlap to the next row and back when there is room", () => {
    expect(labelRows([at(10), at(20), at(45)], 3)).toEqual([0, 1, 0]);
  });

  it("drops a label when every row is taken", () => {
    expect(labelRows([at(10), at(12), at(14)], 2)).toEqual([0, 1, null]);
  });
});
