import { describe, expect, it, vi } from "vitest";

import { renderHook } from "@testing-library/react";

import type { FretboardEvents } from "../types";

import { useFretboardEvents, useFretboardEventsValue } from "./useFretboardEvents";

const mount = (initialProps: FretboardEvents | undefined) =>
  renderHook((events: FretboardEvents | undefined) => useFretboardEventsValue(events), {
    initialProps,
  });

describe("useFretboardEventsValue", () => {
  it("passes each event on to the callback it was given", () => {
    const onRangeChange = vi.fn();
    const onMaxSpanChange = vi.fn();
    const onVisibleStringsChange = vi.fn();
    const { result } = mount({
      onRangeChange,
      onMaxSpanChange,
      onVisibleStringsChange,
    });

    result.current.onRangeChange({ start: 3, end: 8 }, "user");
    result.current.onMaxSpanChange(6);
    result.current.onVisibleStringsChange([1, 2]);

    expect(onRangeChange).toHaveBeenCalledWith({ start: 3, end: 8 }, "user");
    expect(onMaxSpanChange).toHaveBeenCalledWith(6);
    expect(onVisibleStringsChange).toHaveBeenCalledWith([1, 2]);
  });

  it("passes the note events on as well", () => {
    const onNoteHover = vi.fn();
    const onNotePress = vi.fn();
    const onNoteToggle = vi.fn();
    const onTargetToggle = vi.fn();
    const note = {
      coordinate: [1, 3] as [number, number],
      noteId: "C-3",
      sharpNoteName: "C" as const,
      pitchClass: 0,
    };
    const { result } = mount({
      onNoteHover,
      onNotePress,
      onNoteToggle,
      onTargetToggle,
    });

    result.current.onNoteHover("C-3");
    result.current.onNotePress(note);
    result.current.onNoteToggle(note, "enable");
    result.current.onTargetToggle(note);

    expect(onNoteHover).toHaveBeenCalledWith("C-3");
    expect(onNotePress).toHaveBeenCalledWith(note);
    expect(onNoteToggle).toHaveBeenCalledWith(note, "enable");
    expect(onTargetToggle).toHaveBeenCalledWith(note);
  });

  it("passes a position press on with its fret", () => {
    const onPositionPress = vi.fn();
    const { result } = mount({ onPositionPress });

    result.current.onPositionPress(9);

    expect(onPositionPress).toHaveBeenCalledWith(9);
  });

  it("stays silent for an event nobody listens to", () => {
    const { result } = mount(undefined);

    expect(() => {
      result.current.onRangeChange({ start: 0, end: 5 }, "fit");
    }).not.toThrow();
  });

  it("keeps the same object when the callbacks change, so nothing re-renders", () => {
    const { result, rerender } = mount({ onMaxSpanChange: vi.fn() });
    const first = result.current;

    rerender({ onMaxSpanChange: vi.fn() });

    expect(result.current).toBe(first);
  });

  it("calls the latest callback, not the one it started with", () => {
    const stale = vi.fn();
    const fresh = vi.fn();
    const { result, rerender } = mount({ onMaxSpanChange: stale });

    rerender({ onMaxSpanChange: fresh });
    result.current.onMaxSpanChange(null);

    expect(stale).not.toHaveBeenCalled();
    expect(fresh).toHaveBeenCalledWith(null);
  });
});

describe("useFretboardEvents", () => {
  it("is silent outside a board", () => {
    const { result } = renderHook(() => useFretboardEvents());

    expect(() => {
      result.current.onVisibleStringsChange([0]);
    }).not.toThrow();
  });
});
