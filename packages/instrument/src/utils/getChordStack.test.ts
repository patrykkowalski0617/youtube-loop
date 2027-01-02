import { describe, expect, it } from "vitest";
import {
  SCALE_SEMITONE_TEMPLATES,
  type ScaleSemitoneTemplateDataKey,
} from "#data";
import { FULL_CHORD_STACK_SIZE, getChordStack } from "./getChordStack";
import { itemAt } from "./itemAt";
import { mod12 } from "./mod12";

const templateKeys = Object.keys(
  SCALE_SEMITONE_TEMPLATES,
) as ScaleSemitoneTemplateDataKey[];

const templateOf = (key: ScaleSemitoneTemplateDataKey) => [
  ...SCALE_SEMITONE_TEMPLATES[key].template,
];

describe("getChordStack", () => {
  describe("every scale in the knowledge base", () => {
    it.each(templateKeys)("%s yields a full seven-note stack", (key) => {
      expect(getChordStack(templateOf(key), FULL_CHORD_STACK_SIZE)).toHaveLength(
        FULL_CHORD_STACK_SIZE,
      );
    });

    it.each(templateKeys)("%s climbs only by thirds", (key) => {
      const stack = getChordStack(templateOf(key), FULL_CHORD_STACK_SIZE);
      const steps = stack.slice(1).map((note, i) => note - itemAt(stack, i));
      expect(steps.every((step) => step === 3 || step === 4)).toBe(true);
    });

    it.each(templateKeys)("%s never repeats a pitch class", (key) => {
      const stack = getChordStack(templateOf(key), FULL_CHORD_STACK_SIZE);
      expect(new Set(stack.map(mod12)).size).toBe(FULL_CHORD_STACK_SIZE);
    });

    it.each(templateKeys)("%s stacks only notes of that scale", (key) => {
      const template = templateOf(key);
      const stack = getChordStack(template, FULL_CHORD_STACK_SIZE);
      expect(stack.every((note) => template.includes(mod12(note)))).toBe(true);
    });
  });

  describe("scales whose stack is not obvious", () => {
    it("gives the diminished chord a doubly flattened seventh, not a minor seventh", () => {
      const stack = getChordStack(
        templateOf("ultralocrianScale"),
        FULL_CHORD_STACK_SIZE,
      );
      expect(stack.slice(0, 4)).toEqual([0, 3, 6, 9]);
    });

    it("skips the major third when phrygian dominant reaches its eleventh", () => {
      const stack = getChordStack(
        templateOf("phrygianDominantScale"),
        FULL_CHORD_STACK_SIZE,
      );
      expect(stack).toEqual([0, 4, 7, 10, 13, 17, 20]);
    });

    it("raises the eleventh in lydian", () => {
      const stack = getChordStack(
        templateOf("lydianScale"),
        FULL_CHORD_STACK_SIZE,
      );
      expect(stack).toEqual([0, 4, 7, 11, 14, 18, 21]);
    });
  });

  it("returns the triad when asked for three notes", () => {
    expect(getChordStack(templateOf("ionianScale"), 3)).toEqual([0, 4, 7]);
  });

  it("returns nothing when the scale has no stack of thirds", () => {
    expect(getChordStack([0, 1, 2, 3, 4, 5], FULL_CHORD_STACK_SIZE)).toEqual([]);
  });

  it("returns nothing when the scale runs out of notes before the stack is full", () => {
    expect(getChordStack([0, 4, 7], 4)).toEqual([]);
  });
});
