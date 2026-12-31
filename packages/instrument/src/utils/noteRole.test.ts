import { describe, expect, it } from "vitest";

import {
  BASE_CHORDS,
  SCALE_SEMITONE_TEMPLATES,
  type BaseChordDataKey,
} from "#data";
import { getNoteRole } from "./noteRole";

const CHORDS = Object.keys(BASE_CHORDS) as BaseChordDataKey[];
const SEMITONES = Array.from({ length: 12 }, (_, semitone) => semitone);

const rolesOf = (chord: BaseChordDataKey): string[] =>
  SEMITONES.map((semitone) => getNoteRole(chord, semitone));

describe("getNoteRole", () => {
  it("calls the root and the fifth perfect consonances", () => {
    expect(getNoteRole("BaseChord1", 0)).toBe("perfectConsonance");
    expect(getNoteRole("BaseChord1", 7)).toBe("perfectConsonance");
  });

  it("calls the third and the seventh of a major seventh chord guide tones", () => {
    expect(getNoteRole("BaseChord1", 4)).toBe("guideTone");
    expect(getNoteRole("BaseChord1", 11)).toBe("guideTone");
  });

  it("warns about the fourth over a major seventh chord", () => {
    expect(getNoteRole("BaseChord1", 5)).toBe("warn");
  });

  it("moves the guide tone to the flat seventh on a dominant chord", () => {
    expect(getNoteRole("BaseChord5", 10)).toBe("guideTone");
    expect(getNoteRole("BaseChord5", 11)).toBe("color");
  });

  it("warns about the sixth over a natural minor chord", () => {
    expect(getNoteRole("BaseChord6", 8)).toBe("warn");
    expect(getNoteRole("BaseChord6", 3)).toBe("guideTone");
  });

  it("warns about the flat ninth over a half-diminished chord", () => {
    expect(getNoteRole("BaseChord7", 1)).toBe("warn");
  });

  it("falls back to colour for anything the scale does not single out", () => {
    expect(getNoteRole("BaseChord1", 1)).toBe("color");
    expect(getNoteRole("BaseChord1", 6)).toBe("color");
  });

  it("falls back to colour outside the octave rather than throwing", () => {
    expect(getNoteRole("BaseChord1", 12)).toBe("color");
    expect(getNoteRole("BaseChord1", -1)).toBe("color");
  });

  it("calls the root a perfect consonance for every chord", () => {
    const wrong = CHORDS.filter(
      (chord) => getNoteRole(chord, 0) !== "perfectConsonance",
    );

    expect(wrong).toEqual([]);
  });

  it("withholds that name from the fifth of a chord whose fifth is flat", () => {
    expect(getNoteRole("BaseChord7", 7)).toBe("color");
    expect(getNoteRole("BaseChord7dim", 7)).toBe("color");
    expect(getNoteRole("BaseChord1", 7)).toBe("perfectConsonance");
  });

  it("gives every chord at least one guide tone", () => {
    const toneless = CHORDS.filter(
      (chord) => !rolesOf(chord).includes("guideTone"),
    );

    expect(toneless).toEqual([]);
  });

  it("gives every semitone of every chord a role", () => {
    const roles = new Set(CHORDS.flatMap(rolesOf));

    expect([...roles].sort()).toEqual([
      "color",
      "guideTone",
      "perfectConsonance",
      "warn",
    ]);
  });

  it("sorts every note into one role only, so the lookup order cannot matter", () => {
    const doubled = CHORDS.flatMap((chord) => {
      const template =
        SCALE_SEMITONE_TEMPLATES[BASE_CHORDS[chord].baseScaleDataKey];
      const sets = [
        template.perfectConsonances,
        template.guideTones,
        template.avoidNotes,
        template.color,
      ];

      return SEMITONES.filter(
        (semitone) =>
          sets.filter((set) => set.includes(semitone)).length > 1,
      ).map((semitone) => ({ chord, semitone }));
    });

    expect(doubled).toEqual([]);
  });

  it("prefers a warning over calling a note mere colour", () => {
    expect(getNoteRole("BaseChord7dim", 4)).toBe("warn");
  });
});
