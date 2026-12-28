// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { act, cleanup, fireEvent, render } from "@testing-library/react";

import { defaultVideoSettings, emptyHistory, normalizeFragments } from "@/core";
import { playerState, setPlayerState, updateSettings } from "@/player";
import { clearSelection, selectedGroup, selectGroup } from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { flushAsync } from "@/testing/flush";

import { SelectionDock } from "./SelectionDock";

const FRAGMENTS = normalizeFragments([
  { id: "a", start: 10, end: 20, comment: "intro" },
  { id: "b", start: 30, end: 40 },
  { id: "c", start: 50, end: 60 },
]);
const DOCK_CLASS = "test-dock";
const LEFT = "25%";

const dock = (): HTMLElement | null => document.querySelector(".ytloop-selection-dock");
const button = (n: number): HTMLButtonElement => {
  const found = document.querySelectorAll<HTMLButtonElement>(".ytloop-selection-dock button")[n];
  if (!found) throw new Error(`no button ${n}`);
  return found;
};
const select = (anchorId: string, targetId: string): void => {
  act(() => {
    selectGroup({ anchorId, targetId });
    updateSettings({ start: 10, end: 40 });
  });
};

describe("SelectionDock", () => {
  beforeEach(() => {
    installChromeMock();
    setPlayerState({
      videoId: "video",
      fragmentHistory: emptyHistory(),
      settings: { ...defaultVideoSettings(), fragments: FRAGMENTS },
    });
    render(<SelectionDock className={DOCK_CLASS} style={{ left: LEFT }} />);
  });

  afterEach(async () => {
    act(() => {
      clearSelection();
    });
    cleanup();
    await flushAsync();
    setPlayerState({ videoId: null });
    uninstallChromeMock();
  });

  it("is absent while nothing is selected", () => {
    expect(dock()).toBeNull();
  });

  it("carries the class and the place it is given", () => {
    select("a", "b");
    expect(dock()?.classList.contains(DOCK_CLASS)).toBe(true);
    expect(dock()?.style.left).toBe(LEFT);
  });

  it("offers merging, adding new, and clearing", () => {
    select("a", "b");
    expect(button(0).textContent).toBe("Merge (2)");
    expect(button(1).textContent).toBe("New (2)");
    expect(button(2).textContent).toBe("Clear");
  });

  it("merges the selected fragments and empties the selection", () => {
    select("a", "b");
    fireEvent.click(button(0));
    expect(playerState().settings.fragments.map((f) => [f.start, f.end])).toEqual([
      [10, 40],
      [50, 60],
    ]);
    expect(selectedGroup()).toBeNull();
    expect(dock()).toBeNull();
  });

  it("adds a new fragment from the range and empties the selection", () => {
    select("a", "b");
    fireEvent.click(button(1));
    expect(playerState().settings.fragments.map((f) => [f.start, f.end])).toEqual([
      [10, 20],
      [10, 40],
      [30, 40],
      [50, 60],
    ]);
    expect(selectedGroup()).toBeNull();
    expect(dock()).toBeNull();
  });

  it("goes back to the first fragment without touching the list", () => {
    select("a", "b");
    fireEvent.click(button(2));
    expect(selectedGroup()).toBeNull();
    expect(playerState().settings.fragments).toHaveLength(FRAGMENTS.length);
  });
});
