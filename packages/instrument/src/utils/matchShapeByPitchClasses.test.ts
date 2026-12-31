import { describe, expect, it } from "vitest";

import { BASE_CHORDS, type BaseChordDataKey, UNIFIED_MUSIC_KEYS, type UnifiedMusicKeysDataKey } from "#data";
import { getAvailableShapePitchClasses, getAvailableShapesForChord, getShapePitchClasses } from "#utils";
import { matchShapeByPitchClasses } from "./matchShapeByPitchClasses";

const CHORDS = Object.keys(BASE_CHORDS) as BaseChordDataKey[];
const KEYS = Object.keys(UNIFIED_MUSIC_KEYS) as UnifiedMusicKeysDataKey[];

const sameSet = (a: Set<number>, b: Set<number>): boolean =>
  a.size === b.size && [...a].every((value) => b.has(value));

const walkCatalogue = () =>
  KEYS.flatMap((key) =>
    CHORDS.flatMap((chord) =>
      getAvailableShapesForChord(chord).map((shape) => {
        const pitchClasses = getShapePitchClasses(
          key,
          chord,
          shape.guitarShapeDataKey,
          shape.semitoneOffsetFromMajorRoot,
        );

        return {
          key,
          chord,
          shape,
          pitchClasses,
          match: matchShapeByPitchClasses(key, chord, pitchClasses),
        };
      }),
    ),
  );

let catalogueWalk: ReturnType<typeof walkCatalogue> | null = null;

const everyCataloguedShape = () => (catalogueWalk ??= walkCatalogue());

describe("matchShapeByPitchClasses", () => {
  it("recognises the notes of a major seventh arpeggio", () => {
    expect(
      matchShapeByPitchClasses("C", "BaseChord1", new Set([0, 4, 7, 11])),
    ).toEqual({ guitarShapeDataKey: "M7", semitoneOffsetFromMajorRoot: 0 });
  });

  it("does not care what order the notes arrive in", () => {
    expect(
      matchShapeByPitchClasses("C", "BaseChord1", new Set([11, 7, 4, 0])),
    ).toEqual({ guitarShapeDataKey: "M7", semitoneOffsetFromMajorRoot: 0 });
  });

  it("recognises nothing in an empty set of notes", () => {
    expect(matchShapeByPitchClasses("C", "BaseChord1", new Set())).toBeNull();
  });

  it("recognises nothing in a set no shape spells", () => {
    expect(
      matchShapeByPitchClasses(
        "C",
        "BaseChord1",
        new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
      ),
    ).toBeNull();
  });

  it("takes the first catalogued shape when two spell the same notes", () => {
    const sixth = getShapePitchClasses("C", "BaseChord1", "_6", 0);
    const relativeMinorSeventh = getShapePitchClasses(
      "C",
      "BaseChord1",
      "m7",
      9,
    );

    expect(sameSet(sixth, relativeMinorSeventh)).toBe(true);
    expect(matchShapeByPitchClasses("C", "BaseChord1", sixth)).toEqual({
      guitarShapeDataKey: "_6",
      semitoneOffsetFromMajorRoot: 0,
    });
  });

  it("reads the same notes as a different shape in a different key", () => {
    const inC = new Set([0, 4, 7, 11]);

    expect(matchShapeByPitchClasses("C", "BaseChord1", inC)).not.toBeNull();
    expect(matchShapeByPitchClasses("G", "BaseChord1", inC)).toBeNull();
  });

  it("recognises every shape of every chord in every key", () => {
    const unmatched = everyCataloguedShape().filter(
      ({ match }) => match === null,
    );

    expect(unmatched).toEqual([]);
  });

  it("always answers with a shape spelling exactly the notes it was given", () => {
    const wrong = everyCataloguedShape().filter(
      ({ key, chord, match, pitchClasses }) => {
        if (!match) return false;

        const spelled = getShapePitchClasses(
          key,
          chord,
          match.guitarShapeDataKey,
          match.semitoneOffsetFromMajorRoot,
        );

        return !sameSet(spelled, pitchClasses);
      },
    );

    expect(wrong).toEqual([]);
  });

  it("never answers with a shape the chord does not offer", () => {
    const offered = new Set(
      getAvailableShapesForChord("BaseChord5").map(
        (shape) =>
          `${shape.guitarShapeDataKey}|${shape.semitoneOffsetFromMajorRoot}`,
      ),
    );
    const union = getAvailableShapePitchClasses("C", "BaseChord5");
    const match = matchShapeByPitchClasses("C", "BaseChord5", union);

    expect(
      match === null ||
        offered.has(
          `${match.guitarShapeDataKey}|${match.semitoneOffsetFromMajorRoot}`,
        ),
    ).toBe(true);
  });
});
