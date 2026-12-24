import { describe, expect, it } from "vitest";

import { steppedIndex } from "./listNavigation";

const LENGTH = 4;

describe("steppedIndex", () => {
  it("steps forward and back inside the list", () => {
    expect(steppedIndex(1, 1, LENGTH)).toBe(2);
    expect(steppedIndex(2, -1, LENGTH)).toBe(1);
  });

  it("wraps around both ends", () => {
    expect(steppedIndex(LENGTH - 1, 1, LENGTH)).toBe(0);
    expect(steppedIndex(0, -1, LENGTH)).toBe(LENGTH - 1);
  });

  it("starts at the first item when nothing is focused and the step is forward", () => {
    expect(steppedIndex(-1, 1, LENGTH)).toBe(0);
  });
});
