import { describe, expect, it } from "vitest";

import { type FretboardState } from "@/core";

import { boardStateOf, chordKeyOf, musicKeyOf } from "./boardState";

const saved: FretboardState = {
  musicKey: "C",
  baseChordKey: "BaseChord1",
  mode: "ionian",
  shape: { shapeKey: "M7", offset: 0 },
  range: null,
};

describe("boardStateOf", () => {
  it("names a saved board the way the instrument does", () => {
    expect(boardStateOf(saved)).toEqual({
      unifiedMusicKeysDataKey: "C",
      baseChordDataKey: "BaseChord1",
      guitarShapeDataKey: "M7",
      semitoneOffsetFromMajorRoot: 0,
      customShapePitchClasses: null,
    });
  });

  it("leaves out what the instrument no longer knows", () => {
    const old = { ...saved, baseChordKey: "gone", shape: { shapeKey: "gone", offset: 3 } };
    expect(boardStateOf(old)).toMatchObject({
      unifiedMusicKeysDataKey: "C",
      baseChordDataKey: null,
      guitarShapeDataKey: null,
      semitoneOffsetFromMajorRoot: null,
    });
  });

  it("is an empty board where nothing was saved", () => {
    expect(Object.values(boardStateOf(null))).toEqual([null, null, null, null]);
  });
});

describe("the keys of the tables", () => {
  it("are not taken from what every object has", () => {
    expect(musicKeyOf("toString")).toBeNull();
    expect(chordKeyOf("constructor")).toBeNull();
    expect(musicKeyOf(undefined)).toBeNull();
  });
});
