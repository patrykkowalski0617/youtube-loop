import { describe, expect, it } from "vitest";
import {
  SCALE_SEMITONE_TEMPLATES,
  type ScaleSemitoneTemplateDataKey,
} from "#data";
import { getIntervalNames } from "./getIntervalNames";

const templateKeys = Object.keys(
  SCALE_SEMITONE_TEMPLATES,
) as ScaleSemitoneTemplateDataKey[];

const namesOf = (key: ScaleSemitoneTemplateDataKey) =>
  getIntervalNames([...SCALE_SEMITONE_TEMPLATES[key].template]);

const PRACTICAL_NAMES = [
  "1",
  "b3",
  "3",
  "b5",
  "5",
  "#5",
  "bb7",
  "b7",
  "7",
  "b9",
  "9",
  "#9",
  "11",
  "#11",
  "b13",
  "13",
];

describe("getIntervalNames", () => {
  it.each(templateKeys)("%s names every semitone of the octave", (key) => {
    const names = namesOf(key);
    expect(names.size).toBe(12);
    expect(Array.from({ length: 12 }, (_, s) => names.get(s)).every(Boolean)).toBe(
      true,
    );
  });

  it.each(templateKeys)("%s uses only practical chord names", (key) => {
    const unknown = [...namesOf(key).values()].filter(
      (name) => !PRACTICAL_NAMES.includes(name),
    );
    expect(unknown).toEqual([]);
  });

  describe("a note three semitones above the root", () => {
    it("is the third of a minor chord", () => {
      expect(namesOf("dorianScale").get(3)).toBe("b3");
    });

    it("is a sharpened ninth over a dominant chord, whose third is major", () => {
      expect(namesOf("mixolydianScale").get(3)).toBe("#9");
    });

    it("is a sharpened ninth over phrygian dominant too", () => {
      expect(namesOf("phrygianDominantScale").get(3)).toBe("#9");
    });
  });

  describe("the tritone", () => {
    it("is the fifth when the chord is diminished", () => {
      expect(namesOf("locrianScale").get(6)).toBe("b5");
    });

    it("is a sharpened eleventh when the chord has a perfect fifth", () => {
      expect(namesOf("lydianScale").get(6)).toBe("#11");
      expect(namesOf("ionianScale").get(6)).toBe("#11");
    });
  });

  describe("the chord tones keep their function", () => {
    it("spells the diminished seventh bb7 and leaves b7 for the note above it", () => {
      const names = namesOf("ultralocrianScale");
      expect(names.get(9)).toBe("bb7");
      expect(names.get(10)).toBe("b7");
    });

    it("spells the major seventh chord as 1 3 5 7", () => {
      const names = namesOf("ionianScale");
      expect([names.get(0), names.get(4), names.get(7), names.get(11)]).toEqual([
        "1",
        "3",
        "5",
        "7",
      ]);
    });
  });

  describe("tensions follow the document rather than the chord stack", () => {
    it("names the eleventh of the diminished chord by its sound, not its slot", () => {
      expect(namesOf("ultralocrianScale").get(4)).toBe("3");
    });

    it("names the ninth, eleventh and thirteenth of a major chord plainly", () => {
      const names = namesOf("ionianScale");
      expect([names.get(2), names.get(5), names.get(9)]).toEqual([
        "9",
        "11",
        "13",
      ]);
    });

    it("flattens the thirteenth wherever the scale does", () => {
      expect(namesOf("aeolianScale").get(8)).toBe("b13");
      expect(namesOf("ionianScale").get(8)).toBe("b13");
    });
  });
});
