import { describe, expect, it } from "vitest";

import { toggleTargetNote } from "./toggleTargetNote";

const C_MAJOR_SEVENTH = {
  unifiedMusicKeysDataKey: "C",
  baseChordDataKey: "BaseChord1",
  guitarShapeDataKey: "M7",
  semitoneOffsetFromMajorRoot: 0,
} as const;

describe("toggleTargetNote", () => {
  it("adds a chord tone and takes it out again", () => {
    expect(toggleTargetNote(C_MAJOR_SEVENTH, [1], "G")).toEqual([1, 2]);
    expect(toggleTargetNote(C_MAJOR_SEVENTH, [1, 2], "G")).toEqual([1]);
  });

  it("starts from the third and the seventh when nothing was chosen yet", () => {
    expect(toggleTargetNote(C_MAJOR_SEVENTH, undefined, "E")).toEqual([3]);
  });

  it("refuses a note that is no target here", () => {
    expect(toggleTargetNote(C_MAJOR_SEVENTH, [1], "F")).toBeNull();
    expect(toggleTargetNote(C_MAJOR_SEVENTH, [1], "C#")).toBeNull();
  });

  it("has no targets without a chord", () => {
    expect(toggleTargetNote({ ...C_MAJOR_SEVENTH, baseChordDataKey: null }, [1], "E")).toBeNull();
  });
});
