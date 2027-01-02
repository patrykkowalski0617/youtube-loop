import { describe, expect, it } from "vitest";

import { CHORD_CLASSES, SILENT_CLASS } from "./chordClasses";
import { withRepeatedEvidence } from "./repeatedEvidence";

const PER_BAR = 8;
const UNHEARD = -8;
const HOME = [3, 12, 19, 5];
const BRIDGE = [12, 2, 19, 5];

const barOf = (state: number): Float64Array[] =>
  Array.from({ length: PER_BAR }, () => {
    const row = new Float64Array(CHORD_CLASSES).fill(UNHEARD);
    row[state] = 0;
    return row;
  });

const times = (count: number, states: number[]): number[] =>
  Array.from({ length: count }, () => states).flat();

const heardBars = (states: number[]): number[] => {
  const rows = withRepeatedEvidence(states.flatMap(barOf), PER_BAR);
  return states.map((_, bar) => {
    const row = [...(rows[bar * PER_BAR + PER_BAR / 2] ?? [])];
    return row.indexOf(Math.max(...row));
  });
};

describe("withRepeatedEvidence around a part of its own", () => {
  it("keeps a clearly heard sequence in a song with long silent parts", () => {
    const song = [...times(4, [SILENT_CLASS, SILENT_CLASS, SILENT_CLASS, SILENT_CLASS])];
    const states = [...song, ...times(4, HOME), ...times(2, BRIDGE), ...times(4, HOME), ...song];
    const bridge = heardBars(states).slice(32, 40);
    expect(bridge).toEqual(times(2, BRIDGE));
  });

  it("keeps one clearly different bar among many repeats of another chord", () => {
    const states = [...times(20, [21]), 7, 5, ...times(20, [21])];
    expect(heardBars(states)).toEqual(states);
  });
});
