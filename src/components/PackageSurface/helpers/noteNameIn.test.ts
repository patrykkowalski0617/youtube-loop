import { describe, expect, it } from "vitest";

import { noteNameIn } from "./noteNameIn";

describe("noteNameIn", () => {
  it("spells a note as the key does", () => {
    expect(noteNameIn("F", 10)).toBe("Bb");
    expect(noteNameIn("C", 0)).toBe("C");
    expect(noteNameIn("C", 11)).toBe("B");
  });

  it("has no name for what is not a pitch", () => {
    expect(noteNameIn("C", 12)).toBe("");
  });
});
