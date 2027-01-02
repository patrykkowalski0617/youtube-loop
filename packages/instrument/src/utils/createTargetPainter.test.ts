import { describe, expect, it } from "vitest";

import { createTargetPainter, type TargetChoice } from "./createTargetPainter";

const C_MAJOR_SEVENTH = {
  unifiedMusicKeysDataKey: "C",
  baseChordDataKey: "BaseChord1",
  guitarShapeDataKey: "M7",
  semitoneOffsetFromMajorRoot: 0,
} as const;

const paintOf = (
  targets: TargetChoice | undefined,
  sharpNoteName: string | null,
  { isShapeNote = true, isInKeyTonality = true } = {},
) => createTargetPainter(C_MAJOR_SEVENTH, targets)({ sharpNoteName, isShapeNote, isInKeyTonality });

describe("createTargetPainter", () => {
  it("paints the chosen notes with what they are in the chord", () => {
    expect(paintOf([1, 3], "E")).toEqual({ tone: "target", role: "guideTone" });
    expect(paintOf([0], "C")).toEqual({ tone: "target", role: "perfectConsonance" });
  });

  it("leaves the others alone", () => {
    expect(paintOf([1, 3], "C")).toBeNull();
    expect(paintOf([1, 3], null)).toBeNull();
  });

  it("does not paint a chosen note that the shape leaves out", () => {
    expect(paintOf([1], "E", { isShapeNote: false })).toBeNull();
  });

  it("paints everything that is shown when all notes are targets", () => {
    expect(paintOf("all", "D", { isShapeNote: false })).toMatchObject({ role: "color" });
    expect(paintOf("all", "F#", { isShapeNote: false, isInKeyTonality: false })).toBeNull();
  });

  it("paints nothing without a choice or without a chord", () => {
    const noChord = { ...C_MAJOR_SEVENTH, baseChordDataKey: null };
    const note = { sharpNoteName: "E", isShapeNote: true, isInKeyTonality: true };

    expect(paintOf(undefined, "E")).toBeNull();
    expect(createTargetPainter(noChord, "all")(note)).toBeNull();
  });
});
