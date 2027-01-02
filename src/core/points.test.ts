import { describe, expect, it } from "vitest";

import {
  isOutsideLoop,
  normalizePoints,
  pointAhead,
  pointAt,
  withPointMoved,
  withPointState,
} from "./points";

const POINTS = [
  { id: "a", time: 10, state: null },
  { id: "b", time: 20, state: null },
  { id: "c", time: 30, state: null },
];

const timesOf = (id: string, time: number) =>
  withPointMoved(POINTS, id, time).map((p) => `${p.id}@${p.time}`);

describe("withPointMoved", () => {
  it("moves a point past its neighbours and keeps the list in order", () => {
    expect(timesOf("a", 25)).toEqual(["b@20", "a@25", "c@30"]);
  });

  it("lands beside a taken time, on the side it was dropped", () => {
    expect(timesOf("a", 19.9)).toEqual(["a@19.74", "b@20", "c@30"]);
    expect(timesOf("a", 20.1)).toEqual(["b@20", "a@20.26", "c@30"]);
    expect(timesOf("c", 20)).toEqual(["a@10", "b@20", "c@20.26"]);
  });

  it("lands after a point at the very start", () => {
    const list = [
      { id: "a", time: 0, state: null },
      { id: "b", time: 5, state: null },
    ];
    expect(withPointMoved(list, "b", 0).map((p) => p.time)).toEqual([0, 0.26]);
  });

  it("changes nothing for an unknown point or the same time", () => {
    expect(withPointMoved(POINTS, "x", 5)).toBe(POINTS);
    expect(withPointMoved(POINTS, "a", 10)).toBe(POINTS);
  });
});

describe("points in time", () => {
  it("finds the point in force and the one ahead", () => {
    expect(pointAt(POINTS, 20)?.id).toBe("b");
    expect(pointAhead(POINTS, 20)?.id).toBe("c");
    expect(pointAt(POINTS, 5)).toBeNull();
    expect(pointAhead(POINTS, 30)).toBeNull();
  });

  it("tells what lies outside the loop, with room before its start", () => {
    expect([9.6, 9.4, 19.9, 19.96].map((time) => isOutsideLoop(time, 10, 20))).toEqual([
      false,
      true,
      false,
      true,
    ]);
    expect(isOutsideLoop(99, null, null)).toBe(false);
  });
});

describe("withPointState", () => {
  const state = { musicKey: "C", baseChordKey: "G", mode: "ionian", shape: null, range: null };

  it("changes one point, and nothing when the state is the same", () => {
    const changed = withPointState(POINTS, "b", state);
    expect(changed.map((point) => point.state)).toEqual([null, state, null]);
    expect(withPointState(changed, "b", { ...state })).toBe(changed);
    expect(withPointState(POINTS, "gone", state)).toBe(POINTS);
  });
});

describe("normalizePoints", () => {
  const state = {
    musicKey: "C",
    baseChordKey: "G",
    mode: "ionian",
    shape: { shapeKey: "E", offset: 3 },
    range: { start: 1, end: 5 },
    targetNoteIndices: [0, 2],
    customShapePitchClasses: [1],
  };

  it("restores stored points in order of time", () => {
    const stored = [
      { id: "b", time: 2, state, heard: [1, 2] },
      { id: "a", time: 1, state: null },
    ];
    expect(normalizePoints(JSON.parse(JSON.stringify(stored)))).toEqual([stored[1], stored[0]]);
  });

  it("drops what has no time and repairs the rest", () => {
    const [point, ...others] = normalizePoints([
      { time: "1" },
      null,
      {
        time: 3,
        state: { ...state, shape: { shapeKey: 1 }, range: "all", targetNoteIndices: ["x"] },
      },
    ]);
    expect(others).toEqual([]);
    expect(point?.id).toMatch(/^p/);
    expect(point?.state).toMatchObject({ shape: null, range: null, customShapePitchClasses: [1] });
    expect(point?.state).not.toHaveProperty("targetNoteIndices");
  });

  it("does not take a state without a key, a chord or a mode", () => {
    const stored = ["musicKey", "baseChordKey", "mode"].map((name) => ({
      id: name,
      time: 1,
      state: { ...state, [name]: 5 },
    }));
    expect(normalizePoints(stored).map((point) => point.state)).toEqual([null, null, null]);
    expect(normalizePoints("points")).toEqual([]);
  });
});
