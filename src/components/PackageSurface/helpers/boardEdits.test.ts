import { describe, expect, it } from "vitest";

import { type FretboardState } from "@/core";

import { withNoteToggled, withShape, withTargetToggled } from "./boardEdits";

const board: FretboardState = {
  musicKey: "C",
  baseChordKey: "BaseChord1",
  mode: "ionian",
  shape: { shapeKey: "M7", offset: 0 },
  range: null,
};
const edited: FretboardState = { ...board, customShapePitchClasses: [0, 1, 4, 7, 11] };

describe("withShape", () => {
  it("drops the notes changed by hand together with the old shape", () => {
    const next = withShape(edited, "ionian", 0);
    expect(next).toEqual({ ...board, shape: { shapeKey: "ionian", offset: 0 } });
    expect(next).not.toHaveProperty("customShapePitchClasses");
  });
});

describe("withNoteToggled", () => {
  it("keeps a shape that is none of the known ones as a list of notes", () => {
    expect(withNoteToggled(board, 1, "enable")).toEqual(edited);
  });

  it("is the known shape again once the notes spell it", () => {
    expect(withNoteToggled(edited, 1, "disable")).toEqual(board);
  });

  it("has nothing to change without a shape", () => {
    expect(withNoteToggled({ ...board, shape: null }, 1, "enable")).toBeNull();
  });
});

describe("withTargetToggled", () => {
  it("adds a target and takes it out", () => {
    const more = withTargetToggled({ ...board, targetNoteIndices: [1] }, "G");
    expect(more?.targetNoteIndices).toEqual([1, 2]);
    expect(more && withTargetToggled(more, "G")?.targetNoteIndices).toEqual([1]);
  });

  it("refuses a note that cannot be one", () => {
    expect(withTargetToggled(board, "F")).toBeNull();
  });
});
