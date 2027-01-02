import { describe, expect, it } from "vitest";

import {
  BASE_CHORDS,
  type BaseChordDataKey,
  getAvailableShapesForChord,
  getShapePitchClasses,
  type GuitarShapeDataKey,
  type UnifiedMusicKeysDataKey,
} from "@patryk/instrument/theory";

import { type ChordFamily, type FretPoint } from "@/core";

import { heardChordState } from "./heardChordState";
import { shapeChoices } from "./shapeChoices";
import { withShapeEverywhere, withSongShape } from "./songShapes";

const C_MAJOR = 0;
const stateOf = (root: number, family: ChordFamily, tonic = C_MAJOR) =>
  heardChordState({ root, family, seventh: "none" }, tonic);
const proposedFor = (root: number, family: ChordFamily): string[] =>
  shapeChoices(stateOf(root, family)).proposed.flatMap(({ names }) => names[0]?.name ?? []);

describe("shapeChoices", () => {
  it("offers the four-note chord, the pentatonic and the scale of a chord", () => {
    expect(proposedFor(0, "major")).toEqual(["C M7 Arp", "C Major Pent", "C Ionian Scale"]);
    expect(proposedFor(9, "minor")).toEqual(["A m7 Arp", "A Minor Pent", "A Aeolian Scale"]);
    expect(proposedFor(2, "minor")).toEqual(["D m7 Arp", "D Minor Pent", "D Dorian Scale"]);
    expect(proposedFor(7, "major")).toEqual(["G 7 Arp", "G Major Pent", "G Mixolydian Scale"]);
  });

  it("fits the chord that leads to the minor with the notes of the minor", () => {
    expect(proposedFor(4, "major")).toContain("E Phrygian Dominant Scale");
  });

  it("puts names of the same notes in one place, the most popular first", () => {
    const names = shapeChoices(stateOf(0, "major")).proposed[1]?.names.map(({ name }) => name);
    expect(names?.slice(0, 2)).toEqual(["C Major Pent", "A Minor Pent"]);
  });

  it("never lists the same notes twice, for any chord in any key", () => {
    for (const musicKey of ["C", "Db", "A"])
      for (const chordKey of Object.keys(BASE_CHORDS) as BaseChordDataKey[]) {
        const state = { ...stateOf(0, "major"), musicKey, baseChordKey: chordKey };
        const { proposed, others } = shapeChoices(state);
        const notes = [...proposed, ...others].map(({ shapeKey, offset }) =>
          [
            ...getShapePitchClasses(
              musicKey as UnifiedMusicKeysDataKey,
              chordKey,
              shapeKey as GuitarShapeDataKey,
              offset,
            ),
          ]
            .sort((a, b) => a - b)
            .join(),
        );
        const names = [...proposed, ...others].flatMap((shape) => shape.names);
        expect(new Set(notes).size).toBe(notes.length);
        expect(names).toHaveLength(getAvailableShapesForChord(chordKey).length);
      }
  });

  it("keeps every other shape for the list", () => {
    const { proposed, others } = shapeChoices(stateOf(0, "major"));
    const ids = [...proposed, ...others].flatMap(({ names }) => names.map(({ id }) => id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(others.length).toBeGreaterThan(0);
  });
});

describe("a shape chosen for a chord", () => {
  const points: FretPoint[] = [
    stateOf(0, "major"),
    stateOf(7, "major"),
    stateOf(0, "major", 7),
  ].map((state, i) => ({ id: String(i), time: i, state }));
  const shape = { shapeKey: "major_pent", offset: 0 };
  const shaped = withShapeEverywhere(points, stateOf(0, "major"), shape);

  it("reaches every place of that chord, whatever key it was written in", () => {
    expect(shaped.map(({ state }) => state?.shape)).toEqual([
      shape,
      points[1]?.state?.shape,
      { shapeKey: "major_pent", offset: 5 },
    ]);
  });

  it("is used when the chord is put in a new place", () => {
    expect(withSongShape(shaped, stateOf(0, "major")).shape).toEqual(shape);
    expect(withSongShape(shaped, stateOf(5, "major"))).toEqual(stateOf(5, "major"));
  });
});
