import { describe, expect, it } from "vitest";

import { BASE_CHORDS, type BaseChordDataKey } from "#data";

import { getChordRole } from "./getChordRole";
import { MODE_ORDER } from "./diatonicModes";

const DIATONIC_IN_ORDER: BaseChordDataKey[] = [
  "BaseChord1",
  "BaseChord2",
  "BaseChord3",
  "BaseChord4",
  "BaseChord5",
  "BaseChord6",
  "BaseChord7",
];

describe("getChordRole", () => {
  it("groups the degrees of the major scale the classical way", () => {
    expect(DIATONIC_IN_ORDER.map((chord) => getChordRole(chord, "ionian"))).toEqual(
      [
        "tonic",
        "subdominant",
        "tonic",
        "subdominant",
        "dominant",
        "tonic",
        "dominant",
      ],
    );
  });

  it("makes each mode's own degree the tonic", () => {
    expect(getChordRole("BaseChord2", "dorian")).toBe("tonic");
    expect(getChordRole("BaseChord6", "aeolian")).toBe("tonic");
    expect(getChordRole("BaseChord5", "mixolydian")).toBe("tonic");
    expect(getChordRole("BaseChord7", "locrian")).toBe("tonic");
  });

  it("treats iii as a tonic in major and a dominant in minor", () => {
    expect(getChordRole("BaseChord3", "ionian")).toBe("tonic");
    expect(getChordRole("BaseChord3", "aeolian")).toBe("dominant");
  });

  it("rotates the whole grouping with the mode", () => {
    expect(getChordRole("BaseChord1", "dorian")).toBe("dominant");
    expect(getChordRole("BaseChord3", "dorian")).toBe("subdominant");
    expect(getChordRole("BaseChord5", "dorian")).toBe("subdominant");
  });

  it("gives every mode three tonic, two subdominant and two dominant chords", () => {
    for (const mode of MODE_ORDER) {
      const roles = DIATONIC_IN_ORDER.map((chord) => getChordRole(chord, mode));

      expect(roles.filter((role) => role === "tonic")).toHaveLength(3);
      expect(roles.filter((role) => role === "subdominant")).toHaveLength(2);
      expect(roles.filter((role) => role === "dominant")).toHaveLength(2);
    }
  });

  it("keeps the authored role for a borrowed chord, whatever the mode", () => {
    for (const mode of MODE_ORDER) {
      expect(getChordRole("BaseChord3Ph", mode)).toBe(
        BASE_CHORDS.BaseChord3Ph.role,
      );
      expect(getChordRole("BaseChord7dim", mode)).toBe(
        BASE_CHORDS.BaseChord7dim.role,
      );
    }
  });
});
