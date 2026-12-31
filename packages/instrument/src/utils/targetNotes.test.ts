import { describe, expect, it } from "vitest";
import { BASE_CHORDS, type BaseChordDataKey } from "#data";
import { calculateMatrixData } from "./calculateMatrixData";
import { DEFAULT_TARGET_NOTE_INDICES } from "./targetNotes";
import { resolveTargetSharpNoteNames } from "./resolveTargetSharpNoteNames";

const chordKeys = Object.keys(BASE_CHORDS) as BaseChordDataKey[];

describe("DEFAULT_TARGET_NOTE_INDICES", () => {
  it("targets the third and the seventh", () => {
    expect(DEFAULT_TARGET_NOTE_INDICES).toEqual([1, 3]);
  });

  it.each(chordKeys)("resolves to two notes of %s", (chord) => {
    const offset = BASE_CHORDS[chord].semitoneOffsetFromMajorRoot;
    expect(
      resolveTargetSharpNoteNames(
        "C",
        chord,
        "M7",
        offset,
        DEFAULT_TARGET_NOTE_INDICES,
      ),
    ).toHaveLength(2);
  });

  it.each(chordKeys)("points at the guide tones of %s", (chord) => {
    const offset = BASE_CHORDS[chord].semitoneOffsetFromMajorRoot;
    const data = calculateMatrixData("C", chord, "M7", offset);
    const targeted = DEFAULT_TARGET_NOTE_INDICES.map(
      (position) => data.chordDegreeNames[position],
    );
    expect(targeted).toEqual([
      data.chordDegreeNames[1],
      data.chordDegreeNames[3],
    ]);
  });

  it("targets D and G# on the diminished chord, not D and A", () => {
    expect(
      resolveTargetSharpNoteNames(
        "C",
        "BaseChord7dim",
        "dim7",
        11,
        DEFAULT_TARGET_NOTE_INDICES,
      ),
    ).toEqual(["D", "G#"]);
  });

  it("targets E and B on the tonic major seventh", () => {
    expect(
      resolveTargetSharpNoteNames(
        "C",
        "BaseChord1",
        "M7",
        0,
        DEFAULT_TARGET_NOTE_INDICES,
      ),
    ).toEqual(["E", "B"]);
  });
});
