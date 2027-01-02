import { describe, expect, it } from "vitest";

import { BASE_CHORDS, type BaseChordDataKey } from "#data";

import { MODE_ORDER } from "./diatonicModes";
import { getBaseChordRoleNumName } from "./getBaseChordRoleNumName";

const CHORDS = Object.keys(BASE_CHORDS) as BaseChordDataKey[];

describe("getBaseChordRoleNumName", () => {
  it("numbers the plain diatonic chords of a major key", () => {
    const numerals = [
      "BaseChord1",
      "BaseChord2",
      "BaseChord3",
      "BaseChord4",
      "BaseChord5",
      "BaseChord6",
      "BaseChord7",
    ].map((chord) => getBaseChordRoleNumName(chord as BaseChordDataKey, "ionian"));

    expect(numerals).toEqual(["I", "ii", "iii", "IV", "V", "vi", "viiø"]);
  });

  it("renumbers the same chords when the key is read as minor", () => {
    const numerals = [
      "BaseChord6",
      "BaseChord7",
      "BaseChord1",
      "BaseChord2",
      "BaseChord3",
      "BaseChord4",
      "BaseChord5",
    ].map((chord) => getBaseChordRoleNumName(chord as BaseChordDataKey, "aeolian"));

    expect(numerals).toEqual(["i", "iiø", "III", "iv", "v", "VI", "VII"]);
  });

  it("writes the phrygian dominant as a major chord, not a minor third", () => {
    expect(getBaseChordRoleNumName("BaseChord3", "ionian")).toBe("iii");
    expect(getBaseChordRoleNumName("BaseChord3Ph", "ionian")).toBe("III");
  });

  it("marks the diminished seventh with a plain circle", () => {
    expect(getBaseChordRoleNumName("BaseChord7dim", "ionian")).toBe("viio");
  });

  it("spells out the seventh a chord adds", () => {
    expect(getBaseChordRoleNumName("BaseChord1_7", "ionian")).toBe("I (7)");
    expect(getBaseChordRoleNumName("BaseChord4_7", "ionian")).toBe("IV (7)");
    expect(getBaseChordRoleNumName("BaseChord6_M7", "ionian")).toBe("vi (M7)");
  });

  it("keeps the added seventh through every mode", () => {
    const withoutSuffix = MODE_ORDER.filter(
      (mode) => !getBaseChordRoleNumName("BaseChord1_7", mode).endsWith("(7)"),
    );

    expect(withoutSuffix).toEqual([]);
  });

  it("names every chord in every mode", () => {
    const nameless = CHORDS.flatMap((chord) =>
      MODE_ORDER.filter((mode) => getBaseChordRoleNumName(chord, mode) === "").map((mode) => ({
        chord,
        mode,
      })),
    );

    expect(nameless).toEqual([]);
  });

  it("moves a chord one degree down the numerals for each step of the mode", () => {
    expect(MODE_ORDER.map((mode) => getBaseChordRoleNumName("BaseChord1", mode))).toEqual([
      "I",
      "VII",
      "VI",
      "V",
      "IV",
      "III",
      "II",
    ]);
  });
});
