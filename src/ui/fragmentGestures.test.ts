// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultVideoSettings, emptyHistory, normalizeFragments } from "../core";
import { playerState, setPlayerState } from "../player";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { bindFragmentGestures, buildSelectionDock } from "./fragmentGestures";
import { clearSelection, isSelected, selectedIds, toggleSelected } from "./fragmentState";
import { isEditingNote } from "./noteEditor";

const FRAGMENTS = normalizeFragments([
  { id: "a", start: 10, end: 20, comment: "intro" },
  { id: "b", start: 30, end: 40 },
  { id: "c", start: 50, end: 60 },
]);
const [FIRST, SECOND] = FRAGMENTS;
const DOCK_CLASS = "test-dock";

const buttons = (dock: HTMLElement): HTMLButtonElement[] => [
  ...dock.querySelectorAll<HTMLButtonElement>("button"),
];

function node(fragment = FIRST): HTMLElement {
  const host = document.createElement("div");
  document.body.appendChild(host);
  if (fragment) bindFragmentGestures(host, fragment, () => undefined);
  return host;
}

describe("fragment gestures", () => {
  beforeEach(() => {
    installChromeMock();
    document.body.innerHTML = "";
    setPlayerState({
      videoId: "video",
      fragmentHistory: emptyHistory(),
      settings: { ...defaultVideoSettings(), fragments: FRAGMENTS },
    });
  });

  afterEach(async () => {
    for (const input of document.querySelectorAll(".ytloop-note-input")) {
      input.dispatchEvent(new FocusEvent("blur"));
    }
    clearSelection();
    await flushAsync();
    setPlayerState({ videoId: null });
    uninstallChromeMock();
  });

  it("tells what a double click and a right click do", () => {
    expect(node(FIRST).title).toBe(
      "Double-click to edit the note · Right-click to select for merging",
    );
    expect(node(SECOND).title).toBe(
      "Double-click to add a note · Right-click to select for merging",
    );
  });

  it("loads the fragment as the loop on a click", () => {
    node(SECOND).dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(playerState().settings.start).toBe(SECOND?.start);
    expect(playerState().settings.end).toBe(SECOND?.end);
    expect(playerState().settings.enabled).toBe(true);
  });

  it("selects and deselects on a right click and keeps the browser menu away", () => {
    const host = node(FIRST);
    const event = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
    host.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(isSelected("a")).toBe(true);
    host.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    expect(isSelected("a")).toBe(false);
  });

  it("opens the note editor on a double click", () => {
    const host = node(FIRST);
    host.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    expect(host.querySelector<HTMLInputElement>(".ytloop-note-input")?.value).toBe("intro");
    expect(isEditingNote()).toBe(true);
  });
});

describe("selection dock", () => {
  beforeEach(() => {
    installChromeMock();
    setPlayerState({
      videoId: "video",
      fragmentHistory: emptyHistory(),
      settings: { ...defaultVideoSettings(), fragments: FRAGMENTS },
    });
  });

  afterEach(async () => {
    clearSelection();
    await flushAsync();
    setPlayerState({ videoId: null });
    uninstallChromeMock();
  });

  it("is absent while nothing is selected", () => {
    expect(buildSelectionDock(DOCK_CLASS)).toBeNull();
  });

  it("carries the class of the place it is built for", () => {
    toggleSelected("a");
    expect(buildSelectionDock(DOCK_CLASS)?.classList.contains(DOCK_CLASS)).toBe(true);
  });

  it("offers merging only from two selected fragments on", () => {
    toggleSelected("a");
    const [merge] = buttons(buildSelectionDock(DOCK_CLASS) ?? document.body);
    expect(merge?.disabled).toBe(true);
    toggleSelected("b");
    const [enabled] = buttons(buildSelectionDock(DOCK_CLASS) ?? document.body);
    expect(enabled?.disabled).toBe(false);
    expect(enabled?.textContent).toBe("Merge (2)");
  });

  it("always offers to clear the selection", () => {
    toggleSelected("a");
    const [, clear] = buttons(buildSelectionDock(DOCK_CLASS) ?? document.body);
    expect(clear?.disabled).toBe(false);
    expect(clear?.textContent).toBe("Clear selection");
  });

  it("merges the selected fragments and empties the selection", () => {
    toggleSelected("a");
    toggleSelected("b");
    const [merge] = buttons(buildSelectionDock(DOCK_CLASS) ?? document.body);
    merge?.click();
    expect(playerState().settings.fragments.map((f) => [f.start, f.end])).toEqual([
      [10, 40],
      [50, 60],
    ]);
    expect(selectedIds()).toEqual([]);
  });

  it("clears the selection without touching the fragments", () => {
    toggleSelected("a");
    toggleSelected("b");
    const [, clear] = buttons(buildSelectionDock(DOCK_CLASS) ?? document.body);
    clear?.click();
    expect(selectedIds()).toEqual([]);
    expect(playerState().settings.fragments).toHaveLength(FRAGMENTS.length);
  });
});
