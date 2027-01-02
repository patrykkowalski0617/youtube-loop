// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { type MouseEvent } from "react";

import { act, cleanup, renderHook } from "@testing-library/react";

import { defaultVideoSettings, type Fragment } from "@/core";
import { t } from "@/i18n";
import { playerState, setPlayerState, updateSettings } from "@/player";
import { clearSelection, editingNote, selectedGroup, stopEditing } from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";

import { useFragmentGestures } from "./useFragmentGestures";

const first: Fragment = { id: "a", start: 0, end: 10, comment: "" };
const second: Fragment = { id: "b", start: 10, end: 20, comment: "solo" };

const click = (detail = 1) => ({
  detail,
  preventDefault: vi.fn(),
  stopPropagation: vi.fn(),
});

const gesturesOn = (fragment: Fragment) => {
  const { result } = renderHook(() => useFragmentGestures(fragment, "list"));
  const make = (kind: "onClick" | "onContextMenu" | "onDoubleClick", event = click()) => {
    act(() => {
      result.current[kind](event as unknown as MouseEvent);
    });
    return event;
  };
  return { result, make };
};

const loop = (): (number | null)[] => {
  const { start, end } = playerState().settings;
  return [start, end];
};

describe("useFragmentGestures", () => {
  beforeEach(() => {
    installChromeMock();
    setPlayerState({ videoId: "video" });
    updateSettings({ ...defaultVideoSettings(), fragments: [first, second] });
  });

  afterEach(() => {
    cleanup();
    stopEditing();
    clearSelection();
    setPlayerState({ videoId: null });
    updateSettings(defaultVideoSettings());
    uninstallChromeMock();
  });

  it("loops the fragment on a click and lets it go on the next", () => {
    const { make } = gesturesOn(first);
    const event = make("onClick");
    expect(loop()).toEqual([0, 10]);
    expect(event.preventDefault).toHaveBeenCalled();
    make("onClick");
    expect(loop()).not.toEqual([0, 10]);
  });

  it("does not take the second half of a double click for another click", () => {
    const { make } = gesturesOn(first);
    make("onClick");
    const second = make("onClick", click(2));
    expect(loop()).toEqual([0, 10]);
    expect(second.stopPropagation).toHaveBeenCalled();
  });

  it("reaches from the looped fragment to the one clicked with the right button", () => {
    gesturesOn(first).make("onClick");
    gesturesOn(second).make("onContextMenu");
    expect(loop()).toEqual([0, 20]);
    expect(selectedGroup()).toEqual({ anchorId: "a", targetId: "b" });
  });

  it("opens the note on a double click", () => {
    gesturesOn(second).make("onDoubleClick", click(2));
    expect(loop()).toEqual([10, 20]);
    expect(editingNote()).toMatchObject({ id: "b", draft: "solo", surface: "list" });
  });

  it("says what a click will do", () => {
    expect(gesturesOn(first).result.current.title).toContain(t.fragments.addNoteOnBar);
    expect(gesturesOn(second).result.current.title).toContain(t.fragments.editNoteOnBar);
  });
});
