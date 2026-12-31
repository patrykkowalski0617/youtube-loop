import { type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";

import type { FretboardMarks } from "../types";
import {
  FretboardMarksContext,
  useFretboardMarks,
  useFretboardMarksValue,
} from "./useFretboardMarks";

const value = (initialProps?: Partial<FretboardMarks>) =>
  renderHook(
    (marks?: Partial<FretboardMarks>) => useFretboardMarksValue(marks),
    { initialProps },
  );

describe("useFretboardMarksValue", () => {
  it("marks nothing when the project passes no marks", () => {
    const { result } = value();

    expect(result.current).toEqual({
      paint: new Map(),
      lockedNoteIds: [],
      hoverNoteId: null,
    });
  });

  it("passes the marks it was given", () => {
    const paint = new Map([["2-5", { tone: "start" as const }]]);
    const { result } = value({
      paint,
      hoverNoteId: "E-4",
    });

    expect(result.current).toMatchObject({
      paint,
      hoverNoteId: "E-4",
    });
  });

  it("stays the same object while the same marks come in", () => {
    const locked = ["E-4"];
    const { result, rerender } = value({ lockedNoteIds: locked });
    const first = result.current;

    rerender({ lockedNoteIds: locked });

    expect(result.current).toBe(first);
  });

  it("stays the same object while no marks come in at all", () => {
    const { result, rerender } = value();
    const first = result.current;

    rerender(undefined);

    expect(result.current).toBe(first);
  });

  it("changes when the hovered note moves", () => {
    const { result, rerender } = value({ hoverNoteId: "E-4" });
    const first = result.current;

    rerender({ hoverNoteId: "F-4" });

    expect(result.current).not.toBe(first);
  });
});

describe("useFretboardMarks", () => {
  it("reads the marks the board provides", () => {
    const { result: given } = value({ hoverNoteId: "E-4" });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <FretboardMarksContext.Provider value={given.current}>
        {children}
      </FretboardMarksContext.Provider>
    );

    const { result } = renderHook(() => useFretboardMarks(), { wrapper });

    expect(result.current).toBe(given.current);
  });

  it("refuses to run outside a fretboard", () => {
    expect(() => renderHook(() => useFretboardMarks())).toThrow(
      "A fretboard part was rendered outside GuitarFretboard.",
    );
  });
});
