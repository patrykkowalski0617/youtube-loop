import { afterEach, describe, expect, it, vi } from "vitest";

import { normalizeFragments } from "../core";

import {
  clearSelection,
  draftOf,
  isSelected,
  keepSelectionWithin,
  selectedIds,
  setDraft,
  startEditing,
  stopEditing,
  toggleSelected,
  watchSelection,
} from "./fragmentState";

const FRAGMENTS = normalizeFragments([
  { id: "a", start: 1, end: 2 },
  { id: "b", start: 3, end: 4 },
]);

afterEach(() => {
  clearSelection();
  stopEditing();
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
    const stop = watchSelection(watcher);
    toggleSelected("a");
    toggleSelected("b");
    clearSelection();
    stop();
    expect(watcher).toHaveBeenCalledTimes(3);
  });

  it("stays quiet when clearing an empty selection", () => {
    const watcher = vi.fn();
    const stop = watchSelection(watcher);
    clearSelection();
    stop();
    expect(watcher).not.toHaveBeenCalled();
  });

  it("stops telling a watcher that has unsubscribed", () => {
    const watcher = vi.fn();
    watchSelection(watcher)();
    toggleSelected("a");
    expect(watcher).not.toHaveBeenCalled();
  });
});

describe("editing draft", () => {
  it("shows the draft only for the fragment being edited", () => {
    startEditing("a", "first words");
    expect(draftOf("a")).toBe("first words");
    expect(draftOf("b")).toBeNull();
  });

  it("follows what is typed", () => {
    startEditing("a", "");
    setDraft("typed");
    expect(draftOf("a")).toBe("typed");
  });

  it("forgets the draft when editing stops", () => {
    startEditing("a", "x");
    stopEditing();
    expect(draftOf("a")).toBeNull();
  });

  it("ignores a draft when nothing is being edited", () => {
    setDraft("orphan");
    expect(draftOf("a")).toBeNull();
  });

  it("tells watchers when editing starts, changes and stops", () => {
    const watcher = vi.fn();
    const stop = watchSelection(watcher);
    startEditing("a", "");
    setDraft("x");
    stopEditing();
    stop();
    expect(watcher).toHaveBeenCalledTimes(3);
  });
});
