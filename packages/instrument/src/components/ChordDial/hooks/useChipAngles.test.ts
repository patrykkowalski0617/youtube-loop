import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { chordDialHarness } from "#test/chordDialHarness";
import {
  DEGREES_PER_POSITION,
  IONIAN_ACTIVE_INDICES,
} from "../constants";
import { useChipAngles } from "./useChipAngles";

const SEVENTH_SLOT = 11;

const frames: FrameRequestCallback[] = [];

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

});
