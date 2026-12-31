import { describe, expect, it } from "vitest";

import { BASE_CHORDS, type BaseChordDataKey, GUITAR_SHAPES } from "#data";
import { getAvailableShapesForChord } from "./getAvailableShapesForChord";

const CHORDS = Object.keys(BASE_CHORDS) as BaseChordDataKey[];

describe("getAvailableShapesForChord", () => {
  it("offers nothing when no chord is chosen", () => {
    expect(getAvailableShapesForChord(null)).toEqual([]);
  });

  it("offers the arpeggio the chord is named after", () => {
    expect(getAvailableShapesForChord("BaseChord1")).toContainEqual({
      guitarShapeDataKey: "M7",
      semitoneOffsetFromMajorRoot: 0,
    });
  });

  it("offers a shape once per offset it fits the chord at", () => {
    const pentatonics = getAvailableShapesForChord("BaseChord1").filter(
      (shape) => shape.guitarShapeDataKey === "minor_pent",
    );

    expect(pentatonics.map((shape) => shape.semitoneOffsetFromMajorRoot)).toEqual(
      [9, 4],
    );
  });

  it("offers only the diminished arpeggio over a diminished chord", () => {
    expect(getAvailableShapesForChord("BaseChord7dim")).toEqual([
      { guitarShapeDataKey: "dim7", semitoneOffsetFromMajorRoot: 11 },
    ]);
  });

  it("offers at least one shape for every chord in the knowledge base", () => {
    const barren = CHORDS.filter(
      (chord) => getAvailableShapesForChord(chord).length === 0,
    );

    expect(barren).toEqual([]);
  });

  it("only offers shapes that name this chord themselves", () => {
    const wrong = CHORDS.flatMap((chord) =>
      getAvailableShapesForChord(chord).filter(({ guitarShapeDataKey, semitoneOffsetFromMajorRoot }) => {
        const offsets =
          GUITAR_SHAPES[guitarShapeDataKey].semitoneOffsetFromMajorRoot?.[chord];
        return !offsets?.includes(semitoneOffsetFromMajorRoot);
      }),
    );

    expect(wrong).toEqual([]);
  });

  it("keeps the order the shape catalogue lists them in", () => {
    const offered = getAvailableShapesForChord("BaseChord7").map(
      (shape) => shape.guitarShapeDataKey,
    );
    const catalogue = Object.keys(GUITAR_SHAPES);

    const positions = offered.map((shape) => catalogue.indexOf(shape));

    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });
});
