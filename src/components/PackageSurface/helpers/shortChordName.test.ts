import { describe, expect, it } from "vitest";

import { type ChordFamily } from "@/core";

import { heardChordState } from "./heardChordState";
import { shortChordName } from "./shortChordName";

const nameOf = (root: number, family: ChordFamily): string | null =>
  shortChordName(heardChordState({ root, family, seventh: "none" }, 0), "C");

describe("shortChordName", () => {
  it("names the chord by its root and family", () => {
    expect(nameOf(0, "major")).toBe("C");
    expect(nameOf(9, "minor")).toBe("Am");
    expect(nameOf(11, "diminished")).toBe("Bdim");
  });

  it("has no name without a chord", () => {
    expect(shortChordName(null, "C")).toBeNull();
  });
});
