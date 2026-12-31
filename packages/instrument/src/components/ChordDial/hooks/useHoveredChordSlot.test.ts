import { beforeEach, describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";

import { chordDialHarness } from "#test/chordDialHarness";
import { useHoveredChordSlot } from "./useHoveredChordSlot";

const HOVERED_SLOT = 4;

let dial = chordDialHarness();

beforeEach(() => {
  dial = chordDialHarness();
  dial.store.setState({
    hoveredChordSlot: HOVERED_SLOT,
    isModeDragging: false,
  });
});

describe("useHoveredChordSlot", () => {
  it("reports the chip the pointer rests on", () => {
    const { result } = renderHook(() => useHoveredChordSlot(), {
      wrapper: dial.wrapper,
    });

    expect(result.current).toBe(HOVERED_SLOT);
  });

  it("reports nothing while the diatonic pointer is being dragged", () => {
    dial.store.setState({ isModeDragging: true });

    const { result } = renderHook(() => useHoveredChordSlot(), {
      wrapper: dial.wrapper,
    });

    expect(result.current).toBeNull();
  });
});
