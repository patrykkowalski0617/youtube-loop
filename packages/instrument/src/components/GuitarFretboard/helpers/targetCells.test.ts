import { describe, expect, it } from "vitest";

import { getPianoKeys } from "#components/Piano/helpers";
import type { ShapeSelectionKeys, TargetChoice } from "#utils";
import { numberOfFrets } from "../constants";

import { computeBrickGrid } from "./computeBrickGrid";
import { getTargetPaint } from "./targetCells";

const state: ShapeSelectionKeys = {
  unifiedMusicKeysDataKey: "C",
  baseChordDataKey: "BaseChord5",
  guitarShapeDataKey: "dominant",
  semitoneOffsetFromMajorRoot: 7,
};

const WHOLE_NECK = { start: 0, end: numberOfFrets };

const neckNames = (targets?: TargetChoice) => {
  const paint = getTargetPaint(state, WHOLE_NECK, targets);
  return new Set(
    computeBrickGrid(state)
      .flat()
      .filter((cell) => paint.has(cell.coordinate.join("-")))
      .map((cell) => cell.sharpNoteName),
  );
};

const pianoNames = (targets: TargetChoice) =>
  new Set(
    getPianoKeys({
      state,
      firstNoteId: "C-3",
      numberOfKeys: 24,
      showIntervals: false,
      showCandidates: false,
      targetNoteIndices: targets,
    })
      .filter((key) => key.paint)
      .map((key) => key.keyName),
  );

describe("getTargetPaint()", () => {
  it("marks the third and the seventh when nothing is chosen", () => {
    expect(neckNames()).toEqual(new Set(["B", "F"]));
  });

  it("marks every note of the scale when all are asked for", () => {
    expect(neckNames("all").size).toBe(7);
  });

  it("marks the same notes on the piano as on the neck", () => {
    expect(pianoNames([1, 3])).toEqual(neckNames([1, 3]));
    expect(pianoNames("all")).toEqual(neckNames("all"));
  });
});
