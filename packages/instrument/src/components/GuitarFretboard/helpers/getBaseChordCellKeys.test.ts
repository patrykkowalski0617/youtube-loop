import { describe, expect, it } from "vitest";

import type { FretboardCoordinate } from "#data";

import { getBaseChordCellKeys } from "./getBaseChordCellKeys";

const shape = (coordinates: FretboardCoordinate[]) => ({ coordinates });

describe("getBaseChordCellKeys()", () => {
  it("should return an empty set for no shapes", () => {
    expect(getBaseChordCellKeys([], { start: 0, end: 12 }).size).toBe(0);
  });

  it("should emit a string-fret key for every cell of an in-range shape", () => {
    const keys = getBaseChordCellKeys(
      [
        shape([
          [0, 3],
          [1, 4],
        ]),
      ],
      { start: 3, end: 5 },
    );
    expect([...keys].sort()).toEqual(["0-3", "1-4"]);
  });

  it("should drop the whole shape when any cell falls outside the range", () => {
    const keys = getBaseChordCellKeys(
      [
        shape([
          [0, 3],
          [1, 5],
        ]),
      ],
      { start: 3, end: 5 },
    );
    expect(keys.size).toBe(0);
  });

  it("should treat range start as inclusive and end as exclusive", () => {
    const inclusiveStart = getBaseChordCellKeys([shape([[0, 3]])], {
      start: 3,
      end: 5,
    });
    const exclusiveEnd = getBaseChordCellKeys([shape([[0, 5]])], {
      start: 3,
      end: 5,
    });
    expect(inclusiveStart.has("0-3")).toBe(true);
    expect(exclusiveEnd.has("0-5")).toBe(false);
  });

  it("should include only the shapes that fit entirely in range", () => {
    const keys = getBaseChordCellKeys(
      [
        shape([
          [0, 3],
          [1, 3],
        ]),
        shape([
          [2, 3],
          [3, 9],
        ]),
      ],
      { start: 3, end: 5 },
    );
    expect([...keys].sort()).toEqual(["0-3", "1-3"]);
  });
});
