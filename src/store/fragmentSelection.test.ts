import { afterEach, describe, expect, it, vi } from "vitest";

import { normalizeFragments } from "../core";

import {
  clearSelection,
  editingNote,
  fragmentSelectionStore,
  isEditingNote,
  isHovered,
  isSelected,
  keepSelectionWithin,
  selectedIds,
  setDraft,
  setHovered,
  startEditing,
  stopEditing,
  toggleSelected,
} from "./fragmentSelection";

const FRAGMENTS = normalizeFragments([
  { id: "a", start: 1, end: 2 },
  { id: "b", start: 3, end: 4 },
]);

afterEach(() => {
  clearSelection();
  stopEditing();
  setHovered(null);
});

describe("hover", () => {
  it("holds one hovered fragment at a time", () => {
    setHovered("a");
    setHovered("b");
    expect(isHovered("a")).toBe(false);
    expect(isHovered("b")).toBe(true);
  });

  it("announces a change of the hovered fragment and stays quiet on a repeat", () => {
    const listener = vi.fn();
    const stop = fragmentSelectionStore.subscribe(listener);
    setHovered("a");
    setHovered("a");
    setHovered(null);
    stop();
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("forgets a hovered fragment that no longer exists", () => {
    setHovered("gone");
    keepSelectionWithin(FRAGMENTS);
    expect(isHovered("gone")).toBe(false);
  });

  it("keeps a hovered fragment that still exists", () => {
    setHovered("a");
    keepSelectionWithin(FRAGMENTS);
    expect(isHovered("a")).toBe(true);
  });
});

describe("selection", () => {
  it("selects and deselects the same fragment on repeated toggles", () => {
    toggleSelected("a");
    expect(isSelected("a")).toBe(true);
    toggleSelected("a");
    expect(isSelected("a")).toBe(false);
  });

  it("lists the selected ids in the order they were picked", () => {
    toggleSelected("b");
    toggleSelected("a");
    expect(selectedIds()).toEqual(["b", "a"]);
  });

  it("clears everything at once", () => {
    toggleSelected("a");
    toggleSelected("b");
    clearSelection();
    expect(selectedIds()).toEqual([]);
  });

  it("tells watchers when pruning drops something, and only then", () => {
    toggleSelected("a");
    toggleSelected("gone");
    const watcher = vi.fn();
    const stop = fragmentSelectionStore.subscribe(watcher);
    keepSelectionWithin(FRAGMENTS);
    keepSelectionWithin(FRAGMENTS);
    stop();
    expect(watcher).toHaveBeenCalledOnce();
  });

  it("forgets fragments that no longer exist", () => {
    toggleSelected("a");
    toggleSelected("gone");
    keepSelectionWithin(FRAGMENTS);
    expect(selectedIds()).toEqual(["a"]);
  });
});

describe("watching", () => {
  it("tells watchers about every change to the selection", () => {
    const watcher = vi.fn();
    const stop = fragmentSelectionStore.subscribe(watcher);
    toggleSelected("a");
    toggleSelected("b");
    clearSelection();
    stop();
    expect(watcher).toHaveBeenCalledTimes(3);
  });

  it("stays quiet when clearing an empty selection", () => {
    const watcher = vi.fn();
    const stop = fragmentSelectionStore.subscribe(watcher);
    clearSelection();
    stop();
    expect(watcher).not.toHaveBeenCalled();
  });

  it("stops telling a watcher that has unsubscribed", () => {
    const watcher = vi.fn();
    fragmentSelectionStore.subscribe(watcher)();
    toggleSelected("a");
    expect(watcher).not.toHaveBeenCalled();
  });
});

describe("editing draft", () => {
  it("holds the draft of the fragment being edited", () => {
    startEditing("a", "first words", "list");
    expect(editingNote()).toEqual({ id: "a", draft: "first words", surface: "list" });
  });

  it("follows what is typed", () => {
    startEditing("a", "", "list");
    setDraft("typed");
    expect(editingNote()?.draft).toBe("typed");
  });

  it("forgets the draft when editing stops", () => {
    startEditing("a", "x", "list");
    stopEditing();
    expect(editingNote()).toBeNull();
  });

  it("ignores a draft when nothing is being edited", () => {
    setDraft("orphan");
    expect(editingNote()).toBeNull();
  });

  it("knows which surface the note is open on and whether any is open", () => {
    expect(isEditingNote()).toBe(false);
    startEditing("a", "", "timeline");
    expect(editingNote()).toEqual({ id: "a", draft: "", surface: "timeline" });
    expect(isEditingNote()).toBe(true);
  });

  it("tells watchers when editing starts, changes and stops", () => {
    const watcher = vi.fn();
    const stop = fragmentSelectionStore.subscribe(watcher);
    startEditing("a", "", "list");
    setDraft("x");
    stopEditing();
    stop();
    expect(watcher).toHaveBeenCalledTimes(3);
  });
});
