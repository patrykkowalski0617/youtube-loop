import { describe, expect, it } from "vitest";

import { BASE_CHORDS, type BaseChord, type BaseChordShape, CAGED_BASE_CHORDS_SHAPES, UNIFIED_MUSIC_KEYS } from "#data";

import { numberOfFrets } from "../constants";
import { resolveBaseChordShapes } from "./resolveBaseChordShapes";

const major = BASE_CHORDS.BaseChord1;
const dorian = BASE_CHORDS.BaseChord2;

const inC = UNIFIED_MUSIC_KEYS.C;
const inD = UNIFIED_MUSIC_KEYS.D;

const gripsNamed = (shapes: BaseChordShape[], assignment: string) =>
  shapes.filter((shape) => shape.CAGEDassigment === assignment);

const rootFrets = (shapes: BaseChordShape[], assignment: string) =>
  gripsNamed(shapes, assignment)
    .map((shape) => Math.min(...shape.coordinates.map(([, fret]) => fret)))
    .sort((a, b) => a - b);

describe("resolveBaseChordShapes", () => {
  it("lays out every CAGED grip the chord has on file", () => {
    const assignments = new Set(
      resolveBaseChordShapes(major, inC).map((shape) => shape.CAGEDassigment),
    );

    expect([...assignments].sort()).toEqual(
      [
        ...new Set(
          CAGED_BASE_CHORDS_SHAPES.major.map((shape) => shape.CAGEDassigment),
        ),
      ].sort(),
    );
  });

  it("repeats each grip an octave apart, as often as the neck has room", () => {
    const shapes = resolveBaseChordShapes(major, inC);
    const cShape = gripsNamed(shapes, "C");

    expect(cShape).toHaveLength(2);
    expect(rootFrets(shapes, "C")[1] - rootFrets(shapes, "C")[0]).toBe(12);
  });

  it("leaves out an octave that would hang off the end of the neck", () => {
    for (const shape of resolveBaseChordShapes(major, inC))
      for (const [, fret] of shape.coordinates) {
        expect(fret).toBeGreaterThanOrEqual(-3);
        expect(fret).toBeLessThan(numberOfFrets + 12);
      }

    expect(resolveBaseChordShapes(major, inC).length).toBeLessThan(
      CAGED_BASE_CHORDS_SHAPES.major.length * 5,
    );
  });

  it("slides every grip up by the key", () => {
    const fromC = rootFrets(resolveBaseChordShapes(major, inC), "A");
    const fromD = rootFrets(resolveBaseChordShapes(major, inD), "A");

    expect(fromD[0] - fromC[0]).toBe(inD.semitonOffsetFromC);
  });

  it("slides it further by the degree the chord sits on in that key", () => {
    const root = rootFrets(resolveBaseChordShapes(major, inC), "A")[0];
    const second = rootFrets(resolveBaseChordShapes(dorian, inC), "A")[0];

    expect(second - root).toBe(dorian.semitoneOffsetFromMajorRoot);
  });

  it("moves a grip along the neck without moving it across the strings", () => {
    const [grip] = gripsNamed(resolveBaseChordShapes(major, inC), "A");
    const original = CAGED_BASE_CHORDS_SHAPES.major.find(
      (shape) => shape.CAGEDassigment === "A",
    )!;

    expect(grip.coordinates.map(([string]) => string)).toEqual(
      original.coordinates.map(([string]) => string),
    );
  });

  it("hands back nothing for a chord with no CAGED grip on file", () => {
    const unknown = { ...major, CAGEDchordShape: "not-a-shape" } as BaseChord;

    expect(resolveBaseChordShapes(unknown, inC)).toEqual([]);
  });

  it("swaps in the easier fingering only where the grip has one", () => {
    const full = resolveBaseChordShapes(major, inC, false);
    const playable = resolveBaseChordShapes(major, inC, true);

    expect(gripsNamed(playable, "G")[0].coordinates).not.toEqual(
      gripsNamed(full, "G")[0].coordinates,
    );
    expect(gripsNamed(playable, "A")[0].coordinates).toEqual(
      gripsNamed(full, "A")[0].coordinates,
    );
  });

  it("keeps the grip's own name and base fret alongside the moved coordinates", () => {
    const [grip] = gripsNamed(resolveBaseChordShapes(major, inD), "E");

    expect(grip.CAGEDassigment).toBe("E");
    expect(grip.baseFretIndex).toBe(
      CAGED_BASE_CHORDS_SHAPES.major.find(
        (shape) => shape.CAGEDassigment === "E",
      )!.baseFretIndex,
    );
  });
});
