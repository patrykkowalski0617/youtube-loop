import { describe, expect, it } from "vitest";
import { SCALE_MASKS, maskAtDegree, type ScaleMaskDataKey } from "./SCALE_MASKS";
import {
  SCALE_SEMITONE_TEMPLATES,
  type ScaleSemitoneTemplateDataKey,
} from "./SCALE_SEMITONE_TEMPLATES";

const templateKeys = Object.keys(
  SCALE_SEMITONE_TEMPLATES,
) as ScaleSemitoneTemplateDataKey[];

const maskKeys = Object.keys(SCALE_MASKS) as ScaleMaskDataKey[];

describe("SCALE_MASKS", () => {
  it.each(maskKeys)("%s holds seven distinct pitch classes", (key) => {
    expect(new Set(SCALE_MASKS[key]).size).toBe(7);
  });

  it("writes the two harmonic minor masks from one shape", () => {
    const shifted = SCALE_MASKS.parallelHarmonicMinor
      .map((semitone) => (semitone + 9) % 12)
      .sort((a, b) => a - b);
    expect(shifted).toEqual(SCALE_MASKS.relativeHarmonicMinor);
  });

  it("reads the parallel harmonic minor from its seventh degree as the diminished scale", () => {
    expect(maskAtDegree("parallelHarmonicMinor", 11)).toEqual([
      0, 1, 3, 4, 6, 8, 9,
    ]);
  });

  it("does not confuse the relative minor with the parallel one", () => {
    expect(maskAtDegree("relativeHarmonicMinor", 11)).not.toEqual(
      maskAtDegree("parallelHarmonicMinor", 11),
    );
  });
});

describe("SCALE_SEMITONE_TEMPLATES", () => {
  it.each(templateKeys)("%s starts on the root and ascends", (key) => {
    const template = SCALE_SEMITONE_TEMPLATES[key].template;
    expect(template[0]).toBe(0);
    expect([...template].sort((a, b) => a - b)).toEqual([...template]);
  });

  it.each(templateKeys)("%s is a reading of its declared mask", (key) => {
    const scale = SCALE_SEMITONE_TEMPLATES[key];
    expect(scale.template).toEqual(maskAtDegree(scale.mask, scale.keyDegree));
  });

  it.each(templateKeys)("%s sorts every scale note into one role", (key) => {
    const scale = SCALE_SEMITONE_TEMPLATES[key];
    const roles = [
      ...scale.perfectConsonances,
      ...scale.guideTones,
      ...scale.color,
      ...scale.avoidNotes,
    ];
    expect(new Set(roles).size).toBe(roles.length);
    expect(roles.sort((a, b) => a - b)).toEqual([...scale.template]);
  });

  it("gives the diminished scale a doubly flattened seventh", () => {
    expect(SCALE_SEMITONE_TEMPLATES.ultralocrianScale.template).toContain(9);
    expect(SCALE_SEMITONE_TEMPLATES.ultralocrianScale.template).not.toContain(
      10,
    );
  });
});
