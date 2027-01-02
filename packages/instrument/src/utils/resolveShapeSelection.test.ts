import { describe, expect, it } from "vitest";

import { BASE_CHORDS, GUITAR_SHAPES } from "#data";

import { resolveShapeSelection } from "./resolveShapeSelection";

const SELECTION = {
  unifiedMusicKeysDataKey: "D",
  baseChordDataKey: "BaseChord1",
  guitarShapeDataKey: "M7",
  semitoneOffsetFromMajorRoot: 0,
} as const;

describe("resolveShapeSelection", () => {
  it("looks every name up in its table", () => {
    expect(resolveShapeSelection(SELECTION)).toEqual({
      baseChord: BASE_CHORDS.BaseChord1,
      guitarShape: GUITAR_SHAPES.M7,
      keyOffset: 2,
      semitoneOffsetFromMajorRoot: 0,
    });
  });

  it.each(Object.keys(SELECTION))("is no selection without %s", (missing) => {
    expect(resolveShapeSelection({ ...SELECTION, [missing]: null })).toBeNull();
  });
});
