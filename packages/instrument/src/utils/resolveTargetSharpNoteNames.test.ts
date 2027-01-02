import { describe, expect, it } from "vitest";

import { resolveTargetSharpNoteNames } from "./resolveTargetSharpNoteNames";

describe("resolveTargetSharpNoteNames", () => {
  it("names the chord tones at the chosen places of the stack of thirds", () => {
    expect(resolveTargetSharpNoteNames("C", "BaseChord1", "M7", 0, [1, 3])).toEqual(["E", "B"]);
    expect(resolveTargetSharpNoteNames("C", "BaseChord2", "m7", 2, [0, 1])).toEqual(["D", "F"]);
  });

  it("uses sharps whatever the key", () => {
    expect(resolveTargetSharpNoteNames("F", "BaseChord4", "M7", 5, [0])).toEqual(["A#"]);
  });

  it("names nothing when nothing was chosen", () => {
    expect(resolveTargetSharpNoteNames("C", "BaseChord1", "M7", 0, [])).toEqual([]);
  });
});
