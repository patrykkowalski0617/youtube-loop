import { afterEach, describe, expect, it, vi } from "vitest";

import { normalizeFragments } from "../core";

import {
  clearSelection,
  editingNote,
  fragmentSelectionStore,
  isEditingNote,
  isHovered,
  keepSelectionWithin,
  selectedGroup,
  selectGroup,
  setDraft,
  setHovered,
  startEditing,
  stopEditing,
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
  it("holds the ends of the group and clears them", () => {
    selectGroup({ anchorId: "a", targetId: "b" });
    expect(selectedGroup()).toEqual({ anchorId: "a", targetId: "b" });
    clearSelection();
    expect(selectedGroup()).toBeNull();
  });

  it("tells watchers when pruning drops something, and only then", () => {
    selectGroup({ anchorId: "a", targetId: "gone" });
    const watcher = vi.fn();
    const stop = fragmentSelectionStore.subscribe(watcher);
    keepSelectionWithin(FRAGMENTS);
    keepSelectionWithin(FRAGMENTS);
    stop();
    expect(watcher).toHaveBeenCalledOnce();
    expect(selectedGroup()).toBeNull();
  });

  it("keeps a group whose ends still exist", () => {
    selectGroup({ anchorId: "a", targetId: "b" });
    keepSelectionWithin(FRAGMENTS);
    expect(selectedGroup()).not.toBeNull();
  });
});

describe("watching", () => {
  it("tells watchers about every change to the selection", () => {
    const watcher = vi.fn();
    const stop = fragmentSelectionStore.subscribe(watcher);
    selectGroup({ anchorId: "a", targetId: "b" });
    clearSelection();
    stop();
    expect(watcher).toHaveBeenCalledTimes(2);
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
    selectGroup({ anchorId: "a", targetId: "b" });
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
