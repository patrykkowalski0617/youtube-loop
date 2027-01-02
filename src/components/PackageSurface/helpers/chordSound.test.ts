import { describe, expect, it } from "vitest";

import { type FretboardState } from "@/core";

import { chordSoundOf } from "./chordSound";

const stateOf = (musicKey: string, baseChordKey: string): FretboardState => ({
  musicKey,
  baseChordKey,
  mode: "ionian",
  shape: null,
  range: null,
});

describe("chordSoundOf", () => {
  it("hears nothing without a known key and chord", () => {
    expect(chordSoundOf(null)).toBeNull();
    expect(chordSoundOf(stateOf("no such key", "no such chord"))).toBeNull();
  });
});
