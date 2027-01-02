import { describe, expect, it } from "vitest";

import { BASE_CHORDS, type BaseChordDataKey } from "#data";

import { getAvailableShapesForChord } from "./getAvailableShapesForChord";
import {
  getDefaultShapeSelection,
  getSortedShapeOptions,
} from "./getSortedShapeOptions";
import { itemAt } from "./itemAt";

const chordKeys = Object.keys(BASE_CHORDS) as BaseChordDataKey[];

describe("getSortedShapeOptions", () => {
  it("returns nothing without a key or a chord", () => {
    expect(getSortedShapeOptions(null, "BaseChord1")).toEqual([]);
    expect(getSortedShapeOptions("C", null)).toEqual([]);
  });

  it("keeps every shape available for the chord", () => {
    expect(getSortedShapeOptions("C", "BaseChord1")).toHaveLength(
      getAvailableShapesForChord("BaseChord1").length,
    );
  });

  it("orders the shapes from the chord's own root upwards", () => {
    const options = getSortedShapeOptions("C", "BaseChord6");
    expect(options[0]?.labelRootNote).toBe("A");
  });

  it("names each option with its root note and shape label", () => {
    const option = itemAt(getSortedShapeOptions("C", "BaseChord1"), 0);
    expect(option.labelRootNote).toBeTruthy();
    expect(option.labelShapeName).toBeTruthy();
    expect(option.value).toBe(
      `${option.guitarShapeDataKey}|${option.semitoneOffsetFromMajorRoot}`,
    );
  });

  it("keeps every shape in a flat-tuned key, where the labels are spelled with flats", () => {
    const options = getSortedShapeOptions("Eb", "BaseChord1");
    const roots = options.map((option) => option.labelRootNote);

    expect(options).toHaveLength(
      getAvailableShapesForChord("BaseChord1").length,
    );
    expect(roots).toContain("Eb");
    expect(roots).not.toContain("D#");
  });
});

describe("getDefaultShapeSelection", () => {
  it("picks the first shape of the sorted list", () => {
    const first = itemAt(getSortedShapeOptions("C", "BaseChord1"), 0);
    expect(getDefaultShapeSelection("C", "BaseChord1")).toEqual({
      guitarShapeDataKey: first.guitarShapeDataKey,
      semitoneOffsetFromMajorRoot: first.semitoneOffsetFromMajorRoot,
    });
  });

  it.each(chordKeys)("finds a shape for %s", (chord) => {
    expect(getDefaultShapeSelection("C", chord)).not.toBeNull();
  });

  it("returns nothing without a chord", () => {
    expect(getDefaultShapeSelection("C", null)).toBeNull();
  });
});
