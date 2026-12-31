import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { chordDialHarness } from "#test/chordDialHarness";
import {
  CHIP_MOVE_MS,
  DEGREES_PER_POSITION,
  IONIAN_ACTIVE_INDICES,
} from "../constants";
import { useChipAngles } from "./useChipAngles";

const TONIC_SLOT = 0;

const SEVENTH_SLOT = 11;

const frames: FrameRequestCallback[] = [];

const runFrame = (at: number) => {
  const pending = frames.splice(0, frames.length);
  pending.forEach((frame) => frame(at));
};

let dial = chordDialHarness();

beforeEach(() => {
  dial = chordDialHarness();
  frames.length = 0;
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => {
    frames.push(frame);
    return frames.length;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  vi.spyOn(performance, "now").mockReturnValue(0);

  dial.store.setState({
    outerLabels: Object.fromEntries(
      IONIAN_ACTIVE_INDICES.map((slot) => [slot, `chord ${slot}`]),
    ),
    farLabels: {},
    chipAngles: {},
    hoveredChordSlot: null,
    isModeDragging: false,
    showsBorrowedChords: false,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("useChipAngles", () => {
  it("seats every chip at its resting angle without animating", () => {
    renderHook(() => useChipAngles(), { wrapper: dial.wrapper });

    const { chipAngles } = dial.store.getState();

    expect(chipAngles[SEVENTH_SLOT]).toBe(SEVENTH_SLOT * DEGREES_PER_POSITION);
    expect(frames).toHaveLength(0);
  });

  it("travels to the moved chip's angle and stops there", () => {
    renderHook(() => useChipAngles(), { wrapper: dial.wrapper });

    act(() => {
      dial.store.setState({
        hoveredChordSlot: TONIC_SLOT,
        showsBorrowedChords: true,
      });
    });

    expect(frames.length).toBeGreaterThan(0);

    act(() => runFrame(CHIP_MOVE_MS / 2));
    const midway = dial.store.getState().chipAngles[SEVENTH_SLOT];

    act(() => runFrame(CHIP_MOVE_MS));
    const settled = dial.store.getState().chipAngles[SEVENTH_SLOT];

    expect(midway).not.toBe(SEVENTH_SLOT * DEGREES_PER_POSITION);
    expect(settled).toBe(10 * DEGREES_PER_POSITION);
    expect(frames).toHaveLength(0);
  });
});
