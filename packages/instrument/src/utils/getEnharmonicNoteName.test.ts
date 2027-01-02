import { describe, expect, it } from "vitest";

import { getNotes, itemAt } from "#utils";

import { getEnharmonicNoteName } from "./getEnharmonicNoteName";

const notes = getNotes({});
const cSharpDbNote = itemAt(notes, 1);

describe("getEnharmonicNoteName", () => {
  it("returns the sharp name for a sharp-tuned key (C)", () => {
    expect(getEnharmonicNoteName(cSharpDbNote, "C")).toBe("C#");
  });

  it("returns the flat name for a flat-tuned key (F)", () => {
    expect(getEnharmonicNoteName(cSharpDbNote, "F")).toBe("Db");
  });

  it("returns the same name for a non-enharmonic note (C) regardless of key", () => {
    const cNote = itemAt(notes, 0);
    expect(getEnharmonicNoteName(cNote, "C")).toBe("C");
    expect(getEnharmonicNoteName(cNote, "F")).toBe("C");
  });

  it("returns the flat name for the flat-tuned Bb key", () => {
    const aSharpBbNote = itemAt(notes, 10);
    expect(getEnharmonicNoteName(aSharpBbNote, "Bb")).toBe("Bb");
  });

  it("returns the sharp name for the sharp-tuned A key", () => {
    const aSharpBbNote = itemAt(notes, 10);
    expect(getEnharmonicNoteName(aSharpBbNote, "A")).toBe("A#");
  });
});
