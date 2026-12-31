import { beforeEach, describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";

import { chordDialHarness } from "#test/chordDialHarness";
import { IONIAN_ACTIVE_INDICES } from "../constants";
import { useDialChips } from "./useDialChips";

const TONIC_SLOT = 0;

let dial = chordDialHarness();

beforeEach(() => {
  dial = chordDialHarness();
  dial.store.setState({
    outerLabels: Object.fromEntries(
      IONIAN_ACTIVE_INDICES.map((slot) => [slot, `chord ${slot}`]),
    ),
    farLabels: {},
    hoveredChordSlot: null,
    isModeDragging: false,
    showsBorrowedChords: false,
  });
});

describe("useDialChips", () => {
  it("carries the chord labels while nothing is pointed at", () => {
    const { result } = renderHook(() => useDialChips(), {
      wrapper: dial.wrapper,
    });

    expect(result.current.map(({ label }) => label)).toEqual(
      IONIAN_ACTIVE_INDICES.map((slot) => `chord ${slot}`),
    );
    expect(result.current.every(({ degree }) => degree === null)).toBe(true);
  });

  it("turns into the degrees of the chord being pointed at", () => {
    dial.store.setState({ hoveredChordSlot: TONIC_SLOT });

    const { result } = renderHook(() => useDialChips(), {
      wrapper: dial.wrapper,
    });

    expect(result.current.map(({ label }) => label)).toEqual([
      "1",
      "9",
      "3",
      "11",
      "5",
      "13",
      "7",
    ]);
  });

  it("keeps the chord under the pointer where it is", () => {
    dial.store.setState({ hoveredChordSlot: TONIC_SLOT });

    const { result } = renderHook(() => useDialChips(), {
      wrapper: dial.wrapper,
    });
    const tonic = result.current.find(({ id }) => id === TONIC_SLOT);

    expect(tonic?.slot).toBe(TONIC_SLOT);
    expect(tonic?.label).toBe("1");
  });
});
