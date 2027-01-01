import { describe, expect, it } from "vitest";

import { scaleStateAt, withPointMoved } from "./points";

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

describe("scaleStateAt", () => {
  const stateIn = (musicKey: string) => ({
    musicKey,
    baseChordKey: "BaseChord1",
    mode: "ionian",
    shape: null,
    range: null,
  });
  const points = [
    { id: "a", time: 1, state: null },
    { id: "b", time: 2, state: stateIn("C") },
    { id: "c", time: 3, state: null },
    { id: "d", time: 4, state: stateIn("G") },
  ];

  it("keeps the key of the last chord reached", () => {
    expect(scaleStateAt(points, 2)?.musicKey).toBe("C");
    expect(scaleStateAt(points, 3)?.musicKey).toBe("G");
  });

  it("opens with the first chord's key before any chord is reached", () => {
    expect(scaleStateAt(points, -1)?.musicKey).toBe("C");
    expect(scaleStateAt(points, 0)?.musicKey).toBe("C");
  });

  it("knows no key while there is no chord", () => {
    expect(scaleStateAt([], -1)).toBeNull();
  });
});
