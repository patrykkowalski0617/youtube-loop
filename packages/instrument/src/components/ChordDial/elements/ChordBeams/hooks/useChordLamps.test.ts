import { beforeEach, describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";

import {
  ENTRANCE,
  IONIAN_ACTIVE_INDICES,
} from "#components/ChordDial/constants";

import { chordDialHarness } from "#test/chordDialHarness";
import { useChordLamps } from "./useChordLamps";

const litEveryChord = (target = dial) => {
  target.store.setState({
    outerLabels: Object.fromEntries(
      IONIAN_ACTIVE_INDICES.map((slot) => [slot, `chord ${slot}`]),
    ),
  });
};

let dial = chordDialHarness();

beforeEach(() => {
  dial = chordDialHarness();
  litEveryChord();
});

describe("useChordLamps", () => {
  it("gives one lamp to every chord on the ring", () => {
    const { result } = renderHook(() => useChordLamps(), {
      wrapper: dial.wrapper,
    });

    expect(result.current.map(({ slot }) => slot)).toEqual([
      ...IONIAN_ACTIVE_INDICES,
    ]);
  });

  it("holds exactly one lamp back", () => {
    const { result } = renderHook(() => useChordLamps(), {
      wrapper: dial.wrapper,
    });

    expect(
      result.current.filter(({ delay }) => delay === ENTRANCE.lampLateDelay),
    ).toHaveLength(1);
  });

  it("colours the beams from the mode, not from the chord alone", () => {
    const { result: ionian } = renderHook(() => useChordLamps(), {
      wrapper: dial.wrapper,
    });
    const ionianTints = ionian.current.map(({ tint }) => tint);

    const aeolianDial = chordDialHarness({ mode: "aeolian" });
    litEveryChord(aeolianDial);
    const { result: aeolian } = renderHook(() => useChordLamps(), {
      wrapper: aeolianDial.wrapper,
    });

    expect(aeolian.current.map(({ tint }) => tint)).not.toEqual(ionianTints);
  });
});
