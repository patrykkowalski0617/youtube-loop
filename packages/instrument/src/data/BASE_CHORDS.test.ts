import { describe, expect, it } from "vitest";
import { getChordStack, itemAt, mod12 } from "#utils";
import { BASE_CHORDS, type BaseChordDataKey } from "./BASE_CHORDS";
import { GUITAR_SHAPES, type GuitarShapeDataKey } from "./GUITAR_SHAPES";
import { SCALE_SEMITONE_TEMPLATES } from "./SCALE_SEMITONE_TEMPLATES";

const chordKeys = Object.keys(BASE_CHORDS) as BaseChordDataKey[];

const scaleOf = (chord: BaseChordDataKey) => [
  ...SCALE_SEMITONE_TEMPLATES[BASE_CHORDS[chord].baseScaleDataKey].template,
];

const tetradOf = (chord: BaseChordDataKey) => getChordStack(scaleOf(chord), 4);

const symbolOf = (tetrad: number[]): string => {
  const has = (semitones: number) => tetrad.includes(semitones);
  const third = has(4) ? "" : has(3) ? "m" : "?";
  const fifth = has(7) ? "" : has(6) ? "b5" : has(8) ? "#5" : "";
  const seventh = has(11) ? "M7" : has(10) ? "7" : has(9) ? "6" : "";
  if (third === "m" && fifth === "b5" && seventh === "6") return "dim7";
  if (third === "m" && fifth === "b5") return "m7b5";
  if (third === "m" && seventh === "M7") return "m (M7)";
  return third + seventh + fifth;
};

const shapePitchClasses = (
  shape: GuitarShapeDataKey,
  chord: BaseChordDataKey,
  shapeOffset: number,
): number[] => {
  const root = mod12(
    shapeOffset - BASE_CHORDS[chord].semitoneOffsetFromMajorRoot,
  );
  return GUITAR_SHAPES[shape].intervals
    .map((interval) => mod12(interval + root))
    .sort((a, b) => a - b);
};

describe("BASE_CHORDS", () => {
  it.each(chordKeys)("%s names a scale that exists", (chord) => {
    expect(
      SCALE_SEMITONE_TEMPLATES[BASE_CHORDS[chord].baseScaleDataKey],
    ).toBeDefined();
  });

  it.each(chordKeys)("%s builds a four note chord from its scale", (chord) => {
    expect(tetradOf(chord)).toHaveLength(4);
  });

  it.each(chordKeys)("%s is called what its notes spell", (chord) => {
    expect(symbolOf(tetradOf(chord))).toBe(BASE_CHORDS[chord].modeExtendedName);
  });

  describe("the diminished chord and its arpeggio agree", () => {
    it("spell the same four notes", () => {
      expect(shapePitchClasses("dim7", "BaseChord7dim", 11)).toEqual(
        tetradOf("BaseChord7dim")
          .map(mod12)
          .sort((a, b) => a - b),
      );
    });

    it("put the seventh nine semitones above the root, not ten", () => {
      expect(tetradOf("BaseChord7dim")[3]).toBe(9);
    });

    it("stack four notes a minor third apart", () => {
      const tetrad = tetradOf("BaseChord7dim");
      expect(tetrad.slice(1).map((note, i) => note - itemAt(tetrad, i))).toEqual([
        3, 3, 3,
      ]);
    });

    it("leave the minor seventh out of the chord entirely", () => {
      expect(tetradOf("BaseChord7dim")).not.toContain(10);
    });
  });
});
