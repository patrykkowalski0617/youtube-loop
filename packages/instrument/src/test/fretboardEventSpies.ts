import { vi } from "vitest";

import type { FretboardEventsApi } from "#components/GuitarFretboard/hooks";

export const fretboardEventSpies = () =>
  ({
    onRangeChange: vi.fn(),
    onMaxSpanChange: vi.fn(),
    onVisibleStringsChange: vi.fn(),
    onNoteHover: vi.fn(),
    onNotePress: vi.fn(),
    onNoteToggle: vi.fn(),
    onTargetToggle: vi.fn(),
    onPositionPress: vi.fn(),
    onShapePick: vi.fn(),
  }) satisfies FretboardEventsApi;
