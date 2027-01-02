import { describe, expect, it } from "vitest";

import { type FretboardState, type FretPoint, type HeardChord } from "@/core";

import { heardChordState } from "./heardChordState";
import { withShapeEverywhere, withSongShape } from "./songShapes";

const G_MAJOR: HeardChord = { root: 7, family: "major", seventh: "none" };
const C_MAJOR: HeardChord = { root: 0, family: "major", seventh: "none" };
const IN_C = 0;
const IN_E = 4;
const SHAPE = { shapeKey: "major_pent", offset: 7 };

const point = (id: string, state: FretboardState | null): FretPoint => ({ id, time: 0, state });
const g = heardChordState(G_MAJOR, IN_C);
const c = heardChordState(C_MAJOR, IN_C);

describe("withShapeEverywhere", () => {
  it("changes the shape of the same chord only", () => {
    const points = [point("a", g), point("b", c), point("none", null), point("d", g)];
    const changed = withShapeEverywhere(points, g, SHAPE);
    expect(changed.map(({ state }) => state?.shape)).toEqual([SHAPE, c.shape, undefined, SHAPE]);
  });

  it("keeps the shape on the same notes when the chord is written in another key", () => {
    const elsewhere = { ...heardChordState(G_MAJOR, IN_E) };
    expect(elsewhere.musicKey).not.toBe(g.musicKey);
    const [moved] = withShapeEverywhere([point("a", elsewhere)], g, SHAPE);
    const [back] = withShapeEverywhere(
      [point("a", g)],
      elsewhere,
      moved?.state?.shape ?? { shapeKey: "", offset: 0 },
    );
    expect(moved?.state?.shape?.offset).not.toBe(SHAPE.offset);
    expect(back?.state?.shape).toEqual(SHAPE);
  });
});

describe("withSongShape", () => {
  it("takes the shape the song already uses for the chord", () => {
    const used = { ...g, shape: SHAPE };
    expect(withSongShape([point("a", c), point("b", used)], g).shape).toEqual(SHAPE);
  });

  it("leaves a chord that is new to the song", () => {
    expect(withSongShape([point("a", c)], g)).toBe(g);
  });
});
