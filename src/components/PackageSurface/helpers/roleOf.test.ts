import { describe, expect, it } from "vitest";

import { type FretboardState } from "@/core";

import { roleOf } from "./roleOf";

const chord = (baseChordKey: string, mode = "ionian"): FretboardState => ({
  musicKey: "C",
  baseChordKey,
  mode,
  shape: null,
  range: null,
});

describe("roleOf", () => {
  it("tells what the chord does in its key", () => {
    expect(roleOf(chord("BaseChord1"))).toBe("tonic");
    expect(roleOf(chord("BaseChord4"))).toBe("subdominant");
    expect(roleOf(chord("BaseChord5"))).toBe("dominant");
  });

  it("goes by the mode the board is in", () => {
    expect(roleOf(chord("BaseChord2"))).toBe("subdominant");
    expect(roleOf(chord("BaseChord2", "dorian"))).toBe("tonic");
  });

  it("has no answer without a chord it knows", () => {
    expect(roleOf(null)).toBeUndefined();
    expect(roleOf(chord("gone"))).toBeUndefined();
    expect(roleOf({ ...chord("BaseChord1"), musicKey: "H" })).toBeUndefined();
  });
});
