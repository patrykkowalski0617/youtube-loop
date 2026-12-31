import { beforeEach, describe, expect, it } from "vitest";

import type { SegmentRange } from "#types";
import { _4 } from "#data";

import type { Paint } from "../types";
import { computeBrickGrid, type BrickGridInput } from "./computeBrickGrid";
import { noteBufferPayload, type NoteBufferView } from "./noteBufferPayload";

const selection: BrickGridInput = {
  unifiedMusicKeysDataKey: "C",
  baseChordDataKey: "BaseChord1",
  guitarShapeDataKey: "M7",
  semitoneOffsetFromMajorRoot: 0,
};

const grid = computeBrickGrid(selection);

const EMPTY: Paint = new Map();

const ALL_STRINGS = [0, 1, 2, 3, 4, 5];

let view: NoteBufferView;

const ranges = (shown: SegmentRange, played = shown) => {
  view = { ...view, shown, played };
};

const windowOf = (shown: SegmentRange): NoteBufferView => ({ ...view, shown });

const enterExercise = (fingeringVariant = 0) => {
  view = { ...view, editable: false, fingeringVariant };
};

const payload = (paint: Paint = new Map()) =>
  noteBufferPayload(selection, grid, paint, view);

beforeEach(() => {
  view = {
    shown: { start: 7, end: 12 },
    played: { start: 7, end: 12 },
    visibleStrings: ALL_STRINGS,
    editable: true,
    fingeringVariant: null,
  };
});

describe("noteBufferPayload", () => {
  it("hands the grid and the paint it was given straight to the buffer", () => {
    const paint: Paint = new Map([["0-7", { tone: "target" }]]);
    const painted = payload(paint);

    expect(painted.grid).toBe(grid);
    expect(painted.paint).toBe(paint);
  });

  it("hides no fingering while the fretboard is being browsed freely", () => {
    ranges({ start: 5, end: 10 });

    expect([...payload().hiddenKeys]).toEqual([]);
  });

  it("hides the alternate fingering once an exercise takes the neck over", () => {
    ranges({ start: 5, end: 10 });
    enterExercise();

    expect([...payload().hiddenKeys]).toEqual(["2-9"]);
  });

  it("hides over the range the exercise plays, not the wider one it shows", () => {
    ranges({ start: 5, end: 11 }, { start: 5, end: 10 });
    enterExercise();

    expect([...payload().hiddenKeys]).toEqual(["2-9"]);
  });

  it("keeps the fingering the learner picked and hides the others", () => {
    ranges({ start: 5, end: 10 });
    enterExercise(1);

    expect([...payload().hiddenKeys]).toEqual(["1-5"]);
  });

  it("only looks at the strings the learner left visible", () => {
    ranges({ start: 5, end: 10 });
    view = { ...view, visibleStrings: [0, 1] };
    enterExercise();

    expect([...payload().hiddenKeys]).toEqual([]);
  });

  it("warns about a repeated pitch when the window is exactly a shape wide", () => {
    ranges({ start: 5, end: 5 + _4 });

    expect(payload().duplicateNoteId).toBe("E-4");
  });

  it("says nothing about repeats once the window is opened wider", () => {
    ranges({ start: 5, end: 5 + _4 + 1 });

    expect(payload().duplicateNoteId).toBeNull();
  });

  it("says nothing about repeats when the window holds none", () => {
    ranges({ start: 7, end: 7 + _4 });

    expect(payload().duplicateNoteId).toBeNull();
  });

  it("drops the repeat warning during an exercise, where hiding handles it", () => {
    ranges({ start: 5, end: 5 + _4 });
    enterExercise();

    expect(payload().duplicateNoteId).toBeNull();
  });

  it("marks the chord grips that fit the window on screen", () => {
    ranges({ start: 0, end: 5 });

    expect(payload().baseChordKeys.size).toBeGreaterThan(0);
  });

  it("leaves the chord unmarked when the brick has no chord to draw", () => {
    const painted = noteBufferPayload(
      { ...selection, baseChordDataKey: null },
      grid,
      EMPTY,
      view,
    );

    expect(painted.baseChordKeys.size).toBe(0);
  });

  it("marks the chord grips for the window it is painted for", () => {
    ranges({ start: 0, end: 5 });
    const ahead = noteBufferPayload(
      selection,
      grid,
      EMPTY,
      windowOf({ start: 7, end: 12 }),
    );

    expect([...ahead.baseChordKeys]).toEqual([
      ...noteBufferPayload(
        selection,
        grid,
        EMPTY,
        windowOf({ start: 7, end: 12 }),
      ).baseChordKeys,
    ]);
    expect([...ahead.baseChordKeys]).not.toEqual([...payload().baseChordKeys]);
  });

  it("keeps the easier fingering off the neck until the learner asks for it", () => {
    ranges({ start: 0, end: 5 });

    expect(payload().playableChordKeys.size).toBe(0);
  });
});
