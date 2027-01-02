import { describe, expect, it, vi } from "vitest";

import { renderHook } from "@testing-library/react";
import type { MouseEvent } from "react";

import type { PianoKeyModel } from "#components/Piano/types";

import { usePianoKeyPress } from "./usePianoKeyPress";

const keyModel = (isShapeNote: boolean) =>
  ({ noteId: "C-4", keyName: "C", pitchClass: 0, isShapeNote }) as unknown as PianoKeyModel;

const NOTE = { noteId: "C-4", sharpNoteName: "C", pitchClass: 0 };

const pressRight = (isShapeNote: boolean) => {
  const events = { onNoteToggle: vi.fn(), onTargetToggle: vi.fn() };
  const preventDefault = vi.fn();
  const press = renderHook(() => usePianoKeyPress(keyModel(isShapeNote), events)).result.current;
  press.onContextMenu?.({ preventDefault } as unknown as MouseEvent);
  return { ...events, preventDefault };
};

describe("usePianoKeyPress", () => {
  it("offers nothing on a piano nobody edits", () => {
    expect(renderHook(() => usePianoKeyPress(keyModel(true), null)).result.current).toEqual({});
  });

  it("takes a note out of the shape with the right button, without the page's menu", () => {
    const { onNoteToggle, preventDefault } = pressRight(true);

    expect(onNoteToggle).toHaveBeenCalledWith(NOTE, "disable");
    expect(preventDefault).toHaveBeenCalled();
  });

  it("puts a note into the shape the same way", () => {
    expect(pressRight(false).onNoteToggle).toHaveBeenCalledWith(NOTE, "enable");
  });
});
