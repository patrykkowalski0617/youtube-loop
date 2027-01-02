import { describe, expect, it } from "vitest";

import { toggleShapeNote } from "./toggleShapeNote";

const C_MAJOR_SEVENTH = {
  unifiedMusicKeysDataKey: "C",
  baseChordDataKey: "BaseChord1",
  guitarShapeDataKey: "M7",
  semitoneOffsetFromMajorRoot: 0,
} as const;

describe("toggleShapeNote", () => {
  it("makes the shape the player's own once it is none of the known ones", () => {
    expect(toggleShapeNote(C_MAJOR_SEVENTH, 1, "enable")).toEqual({
      guitarShapeDataKey: "M7",
      semitoneOffsetFromMajorRoot: 0,
      customShapePitchClasses: [0, 1, 4, 7, 11],
    });
  });

  it("goes on from the notes already changed", () => {
    const edited = { ...C_MAJOR_SEVENTH, customShapePitchClasses: [0, 1, 4] };

    expect(toggleShapeNote(edited, 0, "disable")?.customShapePitchClasses).toEqual([1, 4]);
  });

  it("recognises a known shape as soon as the notes spell it", () => {
    const edited = { ...C_MAJOR_SEVENTH, customShapePitchClasses: [0, 1, 4, 7, 11] };

    expect(toggleShapeNote(edited, 1, "disable")).toEqual({
      guitarShapeDataKey: "M7",
      semitoneOffsetFromMajorRoot: 0,
      customShapePitchClasses: null,
    });
  });

  it("has nothing to change without a shape", () => {
    expect(
      toggleShapeNote({ ...C_MAJOR_SEVENTH, guitarShapeDataKey: null }, 1, "enable"),
    ).toBeNull();
  });
});
