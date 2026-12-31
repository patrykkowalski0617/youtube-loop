import { describe, expect, it } from "vitest";

import {
  BASE_CHORDS,
  UNIFIED_MUSIC_KEYS,
  type BaseChordDataKey,
  type UnifiedMusicKeysDataKey,
} from "#data";
import {
  getAvailableShapePitchClasses,
  getShapePitchClasses,
} from "./getAvailableShapePitchClasses";
import { getAvailableShapesForChord } from "./getAvailableShapesForChord";

const CHORDS = Object.keys(BASE_CHORDS) as BaseChordDataKey[];
const KEYS = Object.keys(UNIFIED_MUSIC_KEYS) as UnifiedMusicKeysDataKey[];

const sorted = (pitchClasses: Set<number>): number[] =>
  [...pitchClasses].sort((a, b) => a - b);

describe("getShapePitchClasses", () => {
  it("spells a major seventh arpeggio in C", () => {
    expect(sorted(getShapePitchClasses("C", "BaseChord1", "M7", 0))).toEqual([
      0, 4, 7, 11,
    ]);
  });

  it("spells the whole major scale for the ionian shape", () => {
    expect(sorted(getShapePitchClasses("C", "BaseChord1", "ionian", 0))).toEqual(
      [0, 2, 4, 5, 7, 9, 11],
    );
  });

  it("moves the whole set when the key moves", () => {
    expect(sorted(getShapePitchClasses("G", "BaseChord1", "M7", 0))).toEqual([
      2, 6, 7, 11,
    ]);
  });

  it("keeps the shape the same size in every key", () => {
    const wrong = KEYS.filter(
      (key) => getShapePitchClasses(key, "BaseChord1", "M7", 0).size !== 4,
    );

    expect(wrong).toEqual([]);
  });

  it("keeps every pitch class inside the octave", () => {
    const escaped = KEYS.flatMap((key) =>
      CHORDS.flatMap((chord) =>
        getAvailableShapesForChord(chord).flatMap((shape) =>
          sorted(
            getShapePitchClasses(
              key,
              chord,
              shape.guitarShapeDataKey,
              shape.semitoneOffsetFromMajorRoot,
            ),
          ).filter((pitchClass) => pitchClass < 0 || pitchClass > 11),
        ),
      ),
    );

    expect(escaped).toEqual([]);
  });
});

describe("getAvailableShapePitchClasses", () => {
  it("gathers every note any shape of the chord can reach", () => {
    expect(sorted(getAvailableShapePitchClasses("C", "BaseChord1"))).toEqual([
      0, 2, 4, 5, 6, 7, 9, 11,
    ]);
  });

  it("covers each of its shapes", () => {
    const uncovered = CHORDS.flatMap((chord) => {
      const union = getAvailableShapePitchClasses("C", chord);

      return getAvailableShapesForChord(chord).flatMap((shape) =>
        [
          ...getShapePitchClasses(
            "C",
            chord,
            shape.guitarShapeDataKey,
            shape.semitoneOffsetFromMajorRoot,
          ),
        ]
          .filter((pitchClass) => !union.has(pitchClass))
          .map((pitchClass) => ({ chord, shape, pitchClass })),
      );
    });

    expect(uncovered).toEqual([]);
  });

  it("reaches nothing for a chord with no shapes", () => {
    expect(getAvailableShapePitchClasses("C", null as never).size).toBe(0);
  });
});
