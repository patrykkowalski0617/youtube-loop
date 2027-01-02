import { describe, expect, it } from "vitest";

import { BASE_CHORDS, GUITAR_SHAPES } from "#data";

import { generateShapeGrid } from "./generateShapeGrid";

const labelsFor = (
  baseChordDataKey: keyof typeof BASE_CHORDS,
  guitarShapeDataKey: keyof typeof GUITAR_SHAPES,
) => {
  const baseChord = BASE_CHORDS[baseChordDataKey];
  const grid = generateShapeGrid({
    baseChord,
    guitarShape: GUITAR_SHAPES[guitarShapeDataKey],
    keyOffset: 0,
    semitoneOffsetFromMajorRoot: baseChord.semitoneOffsetFromMajorRoot,
  });

  return new Map(
    grid
      .flat()
      .filter((cell) => cell.isShapeNote)
      .map((cell) => [cell.sharpNoteName, cell.intervalName]),
  );
};

const cellsFor = (
  baseChordDataKey: keyof typeof BASE_CHORDS,
  guitarShapeDataKey: keyof typeof GUITAR_SHAPES,
) => {
  const baseChord = BASE_CHORDS[baseChordDataKey];
  const grid = generateShapeGrid({
    baseChord,
    guitarShape: GUITAR_SHAPES[guitarShapeDataKey],
    keyOffset: 0,
    semitoneOffsetFromMajorRoot: baseChord.semitoneOffsetFromMajorRoot,
  });

  return new Map(grid.flat().map((cell) => [cell.sharpNoteName, cell]));
};

describe("generateShapeGrid interval labels", () => {
  it("labels the diminished seventh bb7 rather than M6", () => {
    expect(labelsFor("BaseChord7dim", "dim7").get("G#")).toBe("bb7");
  });

  it("labels the whole diminished arpeggio by chord degree", () => {
    const labels = labelsFor("BaseChord7dim", "dim7");
    expect([labels.get("B"), labels.get("D"), labels.get("F"), labels.get("G#")]).toEqual([
      "1",
      "b3",
      "b5",
      "bb7",
    ]);
  });

  it("leaves the major seventh arpeggio unmarked", () => {
    const labels = labelsFor("BaseChord1", "M7");
    expect([labels.get("C"), labels.get("E"), labels.get("G"), labels.get("B")]).toEqual([
      "1",
      "3",
      "5",
      "7",
    ]);
  });

  it("labels the lydian tritone #11, not T", () => {
    expect(labelsFor("BaseChord4", "lydian").get("B")).toBe("#11");
  });

  it("labels the locrian tritone b5, not T", () => {
    expect(labelsFor("BaseChord7", "m7b5").get("F")).toBe("b5");
  });

  describe("a minor pentatonic laid on the root of a dominant chord", () => {
    it("calls the minor third a sharpened ninth, because the chord's third is major", () => {
      expect(labelsFor("BaseChord5", "minor_pent").get("A#")).toBe("#9");
    });

    it("reads as 1 #9 11 5 b7", () => {
      const labels = labelsFor("BaseChord5", "minor_pent");
      expect([
        labels.get("G"),
        labels.get("A#"),
        labels.get("C"),
        labels.get("D"),
        labels.get("F"),
      ]).toEqual(["1", "#9", "11", "5", "b7"]);
    });

    it("still calls it the third when the chord is minor", () => {
      expect(labelsFor("BaseChord2", "minor_pent").get("F")).toBe("b3");
    });
  });

  describe("the notes of the key that the shape leaves out", () => {
    it("names them by their degree over the base chord", () => {
      const cells = cellsFor("BaseChord1", "M7");

      expect([
        cells.get("D")?.keyIntervalName,
        cells.get("F")?.keyIntervalName,
        cells.get("A")?.keyIntervalName,
      ]).toEqual(["9", "11", "13"]);
    });

    it("names them without claiming they belong to the shape", () => {
      const cells = cellsFor("BaseChord1", "M7");

      expect(cells.get("D")?.isShapeNote).toBe(false);
      expect(cells.get("D")?.intervalName).toBeNull();
      expect(cells.get("D")?.keyIntervalName).toBe("9");
    });

    it("gives a shape note the same name in both fields", () => {
      const cells = cellsFor("BaseChord1", "M7");

      expect(cells.get("E")?.keyIntervalName).toBe("3");
      expect(cells.get("E")?.intervalName).toBe("3");
    });

    it("leaves a note from outside the key unnamed", () => {
      const cells = cellsFor("BaseChord1", "M7");

      expect(cells.get("C#")?.isInKeyTonality).toBe(false);
      expect(cells.get("C#")?.keyIntervalName).toBeNull();
    });

    it("flags the fourth over a major chord as an avoid note", () => {
      const cells = cellsFor("BaseChord1", "M7");

      expect(cells.get("F")?.isAvoidNote).toBe(true);
    });

    it("flags the sixth over a dorian chord, where the fourth is safe", () => {
      const cells = cellsFor("BaseChord2", "m7");

      expect(cells.get("B")?.isAvoidNote).toBe(true);
      expect(cells.get("G")?.isAvoidNote).toBe(false);
    });

    it("flags nothing outside the key", () => {
      const cells = cellsFor("BaseChord1", "M7");

      expect(cells.get("C#")?.isAvoidNote).toBe(false);
    });
  });

  it("reads the altered scale on a dominant as 1 b9 #9 3 #11 b13 b7", () => {
    const labels = labelsFor("BaseChord5", "alt");
    expect([
      labels.get("G"),
      labels.get("G#"),
      labels.get("A#"),
      labels.get("B"),
      labels.get("C#"),
      labels.get("D#"),
      labels.get("F"),
    ]).toEqual(["1", "b9", "#9", "3", "#11", "b13", "b7"]);
  });
});
