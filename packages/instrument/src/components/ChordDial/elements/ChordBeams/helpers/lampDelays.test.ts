import { describe, expect, it } from "vitest";

import { ENTRANCE } from "#components/ChordDial/constants";

import { lampDelays } from "./lampDelays";

const rollOf = (value: number) => () => value;

describe("lampDelays", () => {
  it("lights every lamp at once but one", () => {
    const delays = lampDelays(7, rollOf(0.5));

    expect(delays.filter((delay) => delay === 0)).toHaveLength(6);
    expect(delays.filter((delay) => delay !== 0)).toEqual([
      ENTRANCE.lampLateDelay,
    ]);
  });

  it("picks the late lamp by the roll it is given", () => {
    expect(lampDelays(7, rollOf(0))[0]).toBe(ENTRANCE.lampLateDelay);
    expect(lampDelays(7, rollOf(0.99))[6]).toBe(ENTRANCE.lampLateDelay);
  });

  it("keeps a roll of one inside the lamps it has", () => {
    const delays = lampDelays(3, rollOf(1));

    expect(delays).toHaveLength(3);
    expect(delays[2]).toBe(ENTRANCE.lampLateDelay);
  });

  it("has nothing to delay when no lamp is lit", () => {
    expect(lampDelays(0, rollOf(0.5))).toEqual([]);
  });
});
