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
  });

  it("keeps the chord names while one is pointed at", () => {
    dial.store.setState({ hoveredChordSlot: TONIC_SLOT });

    const { result } = renderHook(() => useDialChips(), {
      wrapper: dial.wrapper,
    });

    expect(result.current.map(({ label }) => label)).toEqual(
      IONIAN_ACTIVE_INDICES.map((slot) => `chord ${slot}`),
    );
  });
});
