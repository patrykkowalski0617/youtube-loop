import { describe, expect, it } from "vitest";

import { DEGREES_PER_POSITION } from "./constants";
import { getDialGeometry } from "./geometry";

const geometry = getDialGeometry();
const RIM = 0.5;

const gapBetween = (
  inner: { radius: number; diameter: number },
  outer: { radius: number; diameter: number },
) => outer.radius - outer.diameter / 2 - (inner.radius + inner.diameter / 2);

const neighbourDistance = (radius: number) =>
  2 * radius * Math.sin((DEGREES_PER_POSITION / 2) * (Math.PI / 180));

describe("getDialGeometry", () => {
  it("leaves the same gap between every pair of neighbouring bands", () => {
    expect(gapBetween(geometry.center, geometry.note)).toBeCloseTo(
      geometry.gap,
    );
    expect(gapBetween(geometry.note, geometry.chord)).toBeCloseTo(geometry.gap);
  });

  it("keeps the same gap between the outermost ring and the rim", () => {
    const rimGap = RIM - (geometry.chord.radius + geometry.chord.diameter / 2);

    expect(rimGap).toBeCloseTo(geometry.gap);
  });

  it("keeps chips apart even where two degrees sit one semitone apart", () => {
    expect(neighbourDistance(geometry.chord.radius)).toBeGreaterThan(
      geometry.chord.diameter,
    );
  });

  it("puts the index halfway between the note ring and the chips", () => {
    const noteEdge = geometry.note.radius + geometry.note.diameter / 2;
    const chipEdge = geometry.chord.radius - geometry.chord.diameter / 2;

    expect(geometry.indexRadius).toBeCloseTo((noteEdge + chipEdge) / 2);
  });

  it("makes a chip larger than a note and smaller than the hub", () => {
    expect(geometry.chord.diameter).toBeGreaterThan(geometry.note.diameter);
    expect(geometry.chord.diameter).toBeLessThan(geometry.center.diameter);
  });

  it("is expressed as fractions of the board, so it fits any screen", () => {
    expect(geometry.chord.radius + geometry.chord.diameter / 2).toBeLessThan(
      RIM,
    );
  });
});
