import { type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";

import type { FretboardShapeState } from "../types";
import {
  FretboardShapeContext,
  useFretboardShape,
  useFretboardShapeValue,
} from "./useFretboardShape";

const C_MAJOR_SEVENTH: FretboardShapeState = {
  unifiedMusicKeysDataKey: "C",
  baseChordDataKey: "BaseChord1",
  guitarShapeDataKey: "M7",
  semitoneOffsetFromMajorRoot: 0,
};

const value = (initialProps: FretboardShapeState) =>
  renderHook((state: FretboardShapeState) => useFretboardShapeValue(state), {
    initialProps,
  });

describe("useFretboardShapeValue", () => {
  it("keeps only the fields that decide the shape, with no custom notes by default", () => {
    const { result } = value({
      ...C_MAJOR_SEVENTH,
      extra: "ignored",
    } as FretboardShapeState);

    expect(result.current).toEqual({
      ...C_MAJOR_SEVENTH,
      customShapePitchClasses: null,
    });
  });

  it("passes the custom notes it was given", () => {
    const custom = [0, 4, 7];
    const { result } = value({
      ...C_MAJOR_SEVENTH,
      customShapePitchClasses: custom,
    });

    expect(result.current.customShapePitchClasses).toBe(custom);
  });

  it("stays the same object when a new object with the same fields comes in", () => {
    const { result, rerender } = value(C_MAJOR_SEVENTH);
    const first = result.current;

    rerender({ ...C_MAJOR_SEVENTH });

    expect(result.current).toBe(first);
  });

  it.each([
    ["key", { unifiedMusicKeysDataKey: "A" }],
    ["chord", { baseChordDataKey: "BaseChord6" }],
    ["shape", { guitarShapeDataKey: "m7" }],
    ["offset", { semitoneOffsetFromMajorRoot: 9 }],
    ["custom notes", { customShapePitchClasses: [0] }],
  ] as [string, Partial<FretboardShapeState>][])(
    "changes when the %s changes",
    (_, change) => {
      const { result, rerender } = value(C_MAJOR_SEVENTH);
      const first = result.current;

      rerender({ ...C_MAJOR_SEVENTH, ...change });

      expect(result.current).not.toBe(first);
    },
  );
});

describe("useFretboardShape", () => {
  it("reads the state the board provides", () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <FretboardShapeContext.Provider value={C_MAJOR_SEVENTH}>
        {children}
      </FretboardShapeContext.Provider>
    );

    const { result } = renderHook(() => useFretboardShape(), { wrapper });

    expect(result.current).toBe(C_MAJOR_SEVENTH);
  });

  it("refuses to run outside a fretboard", () => {
    expect(() => renderHook(() => useFretboardShape())).toThrow(
      "A fretboard part was rendered outside GuitarFretboard.",
    );
  });
});
