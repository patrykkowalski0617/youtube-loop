import { describe, expect, it } from "vitest";

import { renderHook } from "@testing-library/react";

import { itemAt } from "#utils";
import { DEFAULT_FIRST_NOTE_ID, DEFAULT_NUMBER_OF_KEYS } from "../constants";
import type { PianoProps } from "../types";

import { usePianoKeys } from "./usePianoKeys";

const STATE: PianoProps["state"] = {
  unifiedMusicKeysDataKey: "C",
  baseChordDataKey: "BaseChord1",
  guitarShapeDataKey: "M7",
  semitoneOffsetFromMajorRoot: 0,
};

const PLAIN: PianoProps = { state: STATE };

describe("usePianoKeys", () => {
  it("is as long as a guitar reaches unless told otherwise", () => {
    const keys = renderHook(() => usePianoKeys({ state: STATE })).result.current;

    expect(keys).toHaveLength(DEFAULT_NUMBER_OF_KEYS);
    expect(itemAt(keys, 0).noteId).toBe(DEFAULT_FIRST_NOTE_ID);
  });

  it("keeps the same keys while nothing about them changes", () => {
    const piano = renderHook((props: PianoProps) => usePianoKeys(props), {
      initialProps: PLAIN,
    });
    const before = piano.result.current;

    piano.rerender({ state: STATE });
    expect(piano.result.current).toBe(before);

    piano.rerender({ state: STATE, targetNoteIndices: "all" });
    expect(piano.result.current).not.toBe(before);
  });
});
