import { describe, expect, it } from "vitest";

import {
  BASIC_MODES,
  deriveModeNumeral,
  getModeRootOffset,
  isBasicMode,
  isMajorFamilyMode,
  MAJOR_MODE,
  MINOR_MODE,
  MODE_ORDER,
  modeDisplayName,
} from "./diatonicModes";

const DIATONIC_DEGREES = [0, 2, 4, 5, 7, 9, 11];
const CHROMATIC_ONLY = [1, 3, 6, 8, 10];

describe("the modes themselves", () => {
  it("lists the seven modes in the order the scale walks them", () => {
    expect(MODE_ORDER).toEqual([
      "ionian",
      "dorian",
      "phrygian",
      "lydian",
      "mixolydian",
      "aeolian",
      "locrian",
    ]);
  });

  it("roots each mode on its own degree of the major scale", () => {
    expect(MODE_ORDER.map(getModeRootOffset)).toEqual(DIATONIC_DEGREES);
  });

  it("calls ionian major and aeolian minor", () => {
    expect(MAJOR_MODE).toBe("ionian");
    expect(MINOR_MODE).toBe("aeolian");
    expect(BASIC_MODES).toEqual(["ionian", "aeolian"]);
  });

  it("counts only those two as the basic modes", () => {
    expect(MODE_ORDER.filter(isBasicMode)).toEqual(["ionian", "aeolian"]);
  });

  it("puts the modes with a major third in the major family", () => {
    expect(MODE_ORDER.filter(isMajorFamilyMode)).toEqual([
      "ionian",
      "lydian",
      "mixolydian",
    ]);
  });

  it("shows a mode name capitalised", () => {
    expect(MODE_ORDER.map(modeDisplayName)).toEqual([
      "Ionian",
      "Dorian",
      "Phrygian",
      "Lydian",
      "Mixolydian",
      "Aeolian",
      "Locrian",
    ]);
  });
});

describe("deriveModeNumeral", () => {
  it("numbers the degrees of the major scale from its own root", () => {
    expect(DIATONIC_DEGREES.map((degree) => deriveModeNumeral(degree, 0))).toEqual(
      ["I", "ii", "iii", "IV", "V", "vi", "viiø"],
    );
  });

  it("renumbers the same chords from the root of another mode", () => {
    expect(
      DIATONIC_DEGREES.map((degree) => deriveModeNumeral(degree, 9)),
    ).toEqual(["III", "iv", "v", "VI", "VII", "i", "iiø"]);
  });

  it("makes the mode's own root the first degree", () => {
    for (const mode of MODE_ORDER) {
      const offset = getModeRootOffset(mode);
      expect(deriveModeNumeral(offset, offset)).toMatch(/^[Ii]/);
    }
  });

  it("has no numeral for a note outside the scale", () => {
    for (const degree of CHROMATIC_ONLY)
      expect(deriveModeNumeral(degree, 0)).toBe("");
  });

  it("writes a minor chord in lower case and a major one in upper", () => {
    expect(deriveModeNumeral(0, 0, "major")).toBe("I");
    expect(deriveModeNumeral(0, 0, "minor")).toBe("i");
  });

  it("marks a half-diminished chord with a slashed circle", () => {
    expect(deriveModeNumeral(11, 0, "halfDim")).toBe("viiø");
  });

  it("marks a fully diminished chord with a plain circle", () => {
    expect(deriveModeNumeral(11, 0, "dim")).toBe("viio");
  });

  it("lets a caller override the quality the scale would give", () => {
    expect(deriveModeNumeral(4, 0)).toBe("iii");
    expect(deriveModeNumeral(4, 0, "major")).toBe("III");
  });

  it("names every degree of every mode", () => {
    const nameless = MODE_ORDER.flatMap((mode) =>
      DIATONIC_DEGREES.filter(
        (degree) => deriveModeNumeral(degree, getModeRootOffset(mode)) === "",
      ).map((degree) => ({ mode, degree })),
    );

    expect(nameless).toEqual([]);
  });
});
