import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";

import type { ChordDialEvents, ChordDialPick } from "../types";
import {
  useChordDialEvents,
  useChordDialEventsValue,
} from "./useChordDialEvents";

const PICK: ChordDialPick = {
  musicKey: "C",
  baseChordKey: "BaseChord1",
  mode: "ionian",
};

describe("useChordDialEventsValue", () => {
  it("forwards a pick and a mode turn to the callbacks it is handed", () => {
    const events = { onChordPick: vi.fn(), onModeChange: vi.fn() };
    const { result } = renderHook(() => useChordDialEventsValue(events));

    result.current.onChordPick(PICK);
    result.current.onModeChange("dorian");

    expect(events.onChordPick).toHaveBeenCalledWith(PICK);
    expect(events.onModeChange).toHaveBeenCalledWith("dorian");
  });

  it("keeps one object across renders and calls the latest callbacks", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { result, rerender } = renderHook(
      ({ events }: { events: ChordDialEvents }) =>
        useChordDialEventsValue(events),
      { initialProps: { events: { onModeChange: first } } },
    );
    const api = result.current;

    rerender({ events: { onModeChange: second } });
    result.current.onModeChange("lydian");

    expect(result.current).toBe(api);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith("lydian");
  });

  it("stays silent where no callback is given", () => {
    const { result } = renderHook(() => useChordDialEventsValue());

    expect(() => result.current.onChordPick(PICK)).not.toThrow();
    expect(() => result.current.onModeChange("ionian")).not.toThrow();
  });
});

describe("useChordDialEvents", () => {
  it("is silent outside a dial", () => {
    const { result } = renderHook(() => useChordDialEvents());

    expect(() => result.current.onModeChange("ionian")).not.toThrow();
  });
});
