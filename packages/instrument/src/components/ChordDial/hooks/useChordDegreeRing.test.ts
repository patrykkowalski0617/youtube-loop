import { beforeEach, describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";

import { chordDialHarness } from "#test/chordDialHarness";
import { useChordDegreeRing } from "./useChordDegreeRing";

const FIFTH_SLOT = 7;
const THIRD_SLOT = 4;

let dial = chordDialHarness();

beforeEach(() => {
  dial = chordDialHarness();
  dial.store.setState({
    hoveredChordSlot: null,
    isModeDragging: false,
    showsBorrowedChords: false,
  });
});

describe("useChordDegreeRing", () => {
  it("shows nothing until a chord is pointed at", () => {
    const { result } = renderHook(() => useChordDegreeRing(), {
      wrapper: dial.wrapper,
    });

    expect(result.current.size).toBe(0);
  });

  it("gives the degrees of the chord under the pointer", () => {
    dial.store.setState({ hoveredChordSlot: FIFTH_SLOT });

    const { result } = renderHook(() => useChordDegreeRing(), {
      wrapper: dial.wrapper,
    });

    const intervals = [...result.current.values()].map(
      ({ interval }) => interval,
    );

    expect(intervals).toContain("b7");
    expect(result.current.get(FIFTH_SLOT)?.interval).toBe("1");
  });

  it("reads the borrowed chord when the borrowed ring is shown", () => {
    const intervalsOf = (ring: Map<number, { interval: string }>) =>
      [...ring.values()].map(({ interval }) => interval);

    dial.store.setState({ hoveredChordSlot: 0 });
    const { result, unmount } = renderHook(() => useChordDegreeRing(), {
      wrapper: dial.wrapper,
    });
    const inKey = intervalsOf(result.current);
    unmount();

    dial.store.setState({ showsBorrowedChords: true });
    const { result: borrowed } = renderHook(() => useChordDegreeRing(), {
      wrapper: dial.wrapper,
    });

    expect(inKey).toContain("7");
    expect(intervalsOf(borrowed.current)).toContain("b7");
  });

  it("reads the chord of the mode it is handed", () => {
    const intervalsOf = (ring: Map<number, { interval: string }>) =>
      [...ring.values()].map(({ interval }) => interval).sort();

    dial.store.setState({ hoveredChordSlot: THIRD_SLOT });
    const { result: ionian } = renderHook(() => useChordDegreeRing(), {
      wrapper: dial.wrapper,
    });

    const aeolianDial = chordDialHarness({ mode: "aeolian" });
    aeolianDial.store.setState({ hoveredChordSlot: THIRD_SLOT });
    const { result: aeolian } = renderHook(() => useChordDegreeRing(), {
      wrapper: aeolianDial.wrapper,
    });

    expect(intervalsOf(aeolian.current)).not.toEqual(
      intervalsOf(ionian.current),
    );
  });

  it("stays quiet while the diatonic pointer is being dragged", () => {
    dial.store.setState({
      hoveredChordSlot: FIFTH_SLOT,
      isModeDragging: true,
    });

    const { result } = renderHook(() => useChordDegreeRing(), {
      wrapper: dial.wrapper,
    });

    expect(result.current.size).toBe(0);
  });
});
