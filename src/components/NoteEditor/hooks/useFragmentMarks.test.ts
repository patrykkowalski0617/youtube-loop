// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { defaultVideoSettings, type Fragment } from "@/core";
import { updateSettings } from "@/player";
import { clearSelection, isHovered, setHovered, startEditing, stopEditing } from "@/store";

import { useFragmentMarks } from "./useFragmentMarks";

const fragment: Fragment = { id: "a", start: 0, end: 10, comment: "" };

const marksOn = () => renderHook(() => useFragmentMarks(fragment, "list")).result;

describe("useFragmentMarks", () => {
  afterEach(() => {
    cleanup();
    stopEditing();
    setHovered(null);
    clearSelection();
    updateSettings(defaultVideoSettings());
  });

  it("marks the fragment that is looped", () => {
    const marks = marksOn();
    expect(marks.current[0].current).toBe(false);
    act(() => {
      updateSettings({ fragments: [fragment], start: 0, end: 10 });
    });
    expect(marks.current[0].current).toBe(true);
  });

  it("is marked under the pointer on every surface", () => {
    const marks = marksOn();
    act(() => {
      marks.current[1].onPointerEnter();
    });
    expect(marks.current[0].hovered).toBe(true);
    act(() => {
      marks.current[1].onPointerLeave();
    });
    expect(marks.current[0].hovered).toBe(false);
  });

  it("does not take away the mark of the fragment the pointer went to", () => {
    const marks = marksOn();
    act(() => {
      setHovered("b");
      marks.current[1].onPointerLeave();
    });
    expect(isHovered("b")).toBe(true);
  });

  it("shows the draft everywhere but the field only where the writing is", () => {
    const marks = marksOn();
    act(() => {
      startEditing("a", "dra", "timeline");
    });
    expect(marks.current[0]).toMatchObject({ draft: "dra", editingHere: false });
    act(() => {
      startEditing("a", "draft", "list");
    });
    expect(marks.current[0]).toMatchObject({ draft: "draft", editingHere: true });
  });
});
