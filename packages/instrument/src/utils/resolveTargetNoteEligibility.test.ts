import { describe, expect, it } from "vitest";
import { resolveTargetSharpNoteNames } from "#utils";
import { resolveTargetNoteEligibility } from "./resolveTargetNoteEligibility";

const dimEligibility = (sharpNoteName: "B" | "D" | "F" | "G#" | "A") =>
  resolveTargetNoteEligibility(
    "C",
    "BaseChord7dim",
    "dim7",
    11,
    sharpNoteName,
  );

describe("target notes on the diminished chord", () => {
  it("offers the doubly flattened seventh as the fourth chord tone", () => {
    expect(dimEligibility("G#")).toEqual({
      position: 3,
      isEligible: true,
      reason: null,
    });
  });

  it("no longer treats the minor seventh as a chord tone", () => {
    expect(dimEligibility("A").reason).toBe("notInChord");
  });

  it.each([
    ["B", 0],
    ["D", 1],
    ["F", 2],
  ] as const)("places %s at position %i", (note, position) => {
    expect(dimEligibility(note).position).toBe(position);
  });

  it("resolves the seventh to the note the arpeggio draws", () => {
    expect(
      resolveTargetSharpNoteNames("C", "BaseChord7dim", "dim7", 11, [3]),
    ).toEqual(["G#"]);
  });

  it("resolves the default target to the third", () => {
    expect(
      resolveTargetSharpNoteNames("C", "BaseChord7dim", "dim7", 11, [1]),
    ).toEqual(["D"]);
  });
});
