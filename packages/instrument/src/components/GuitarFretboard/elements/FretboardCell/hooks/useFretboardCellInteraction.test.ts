import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createElement, type ReactNode } from "react";

import { act, renderHook } from "@testing-library/react";

import {
  FretboardDisplayContext,
  FretboardEventsContext,
  type GeneratedShape,
  useFretboardViewValues,
} from "#components/GuitarFretboard/hooks";
import { fretboardEventSpies } from "#test/fretboardEventSpies";
import type { FretboardCellDisplay } from "../types";

import { useFretboardCellInteraction } from "./useFretboardCellInteraction";

const note = (): GeneratedShape => ({
  sharpNoteName: "E",
  flatNoteName: "E",
  octaveNumber: 4,
  isEnharmonic: false,
  noteId: "E-4",
  isShapeNote: true,
  isAvoidNote: false,
  intervalName: "3",
  keyIntervalName: "3",
  isInKeyTonality: true,
  isAvailableShapeNote: true,
  coordinate: [0, 2],
});

const display = (): FretboardCellDisplay => ({
  buildActive: true,
  isPlaying: false,
  sharpNoteName: "E",
  noteChromatic: 4,
  isShapeCell: true,
  isEnableCandidate: false,
  handleMouseEnter: () => undefined,
  handleMouseLeave: () => undefined,
});

const events = fretboardEventSpies();

const board =
  (noteEditing: boolean) =>
  ({ children }: { children: ReactNode }) => {
    const { displayView } = useFretboardViewValues({
      range: { start: 0, end: 5 },
      noteEditing,
    });
    return createElement(
      FretboardDisplayContext.Provider,
      { value: displayView },
      createElement(FretboardEventsContext.Provider, { value: events }, children),
    );
  };

const cell = (noteEditing: boolean, overrides: Partial<FretboardCellDisplay> = {}) =>
  renderHook(() => useFretboardCellInteraction(note(), { ...display(), ...overrides }), {
    wrapper: board(noteEditing),
  }).result;

const PRESSED = {
  coordinate: [0, 2],
  noteId: "E-4",
  sharpNoteName: "E",
  pitchClass: 4,
};

describe("what a cell reports to the host", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.values(events).forEach((event) => event.mockClear());
  });

  afterEach(() => vi.useRealTimers());

  it("reports every press, whether the host edits notes or not", () => {
    const result = cell(false);

    act(() => {
      result.current.handleClick();
    });

    expect(events.onNotePress).toHaveBeenCalledWith(PRESSED);
  });

  it("asks to retarget a shape note on a single tap", () => {
    const result = cell(true);

    act(() => {
      result.current.handleClick();
    });
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(events.onTargetToggle).toHaveBeenCalledWith(PRESSED);
    expect(events.onNoteToggle).not.toHaveBeenCalled();
  });

  it("asks to switch a shape note off on a double tap", () => {
    const result = cell(true);

    act(() => {
      result.current.handleClick();
    });
    act(() => {
      result.current.handleClick();
    });

    expect(events.onNoteToggle).toHaveBeenCalledWith(PRESSED, "disable");
    expect(events.onTargetToggle).not.toHaveBeenCalled();
  });

  it("asks to switch a candidate note on on a right click", () => {
    const result = cell(true, { isShapeCell: false, isEnableCandidate: true });
    const preventDefault = vi.fn();

    act(() => {
      result.current.handleContextMenu({ preventDefault } as never);
    });

    expect(events.onNoteToggle).toHaveBeenCalledWith(PRESSED, "enable");
    expect(preventDefault).toHaveBeenCalled();
  });

  it("asks for nothing while the host has no brick to edit", () => {
    const result = cell(false);

    act(() => {
      result.current.handleClick();
    });
    act(() => {
      result.current.handleClick();
    });
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(result.current.isCellInteractive).toBe(false);
    expect(events.onNoteToggle).not.toHaveBeenCalled();
    expect(events.onTargetToggle).not.toHaveBeenCalled();
  });

  it("never retargets a note that is not part of the shape", () => {
    const result = cell(true, { isShapeCell: false, isEnableCandidate: true });

    act(() => {
      result.current.handleClick();
    });
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(events.onTargetToggle).not.toHaveBeenCalled();
  });
});
