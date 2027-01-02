// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { act, fireEvent } from "@testing-library/react";

import { emptyHistory, normalizeFragments } from "@/core";
import {
  attachVideo,
  loadForVideo,
  loadGlobal,
  playerState,
  runtime,
  setPlayerState,
  updateSettings,
} from "@/player";
import {
  clearSelection,
  isEditingNote,
  isHovered,
  setHovered,
  startEditing,
  stopEditing,
} from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { flushAsync } from "@/testing/flush";
import { closeWindows, removeLoopControls, renderLoopControls } from "@/testing/loopControls";

const VIDEO_ID = "video";
const FRAGMENTS = [
  { id: "a", start: 10, end: 20, comment: "intro" },
  { id: "b", start: 30, end: 40, comment: "" },
  { id: "c", start: 50, end: 60, comment: "outro" },
];

let panel: HTMLElement;

const rows = (): HTMLElement[] => [...panel.querySelectorAll<HTMLElement>(".ytloop-fragment-row")];
const row = (n: number): HTMLElement => {
  const found = rows()[n];
  if (!found) throw new Error(`no row ${n}`);
  return found;
};
const loadArea = (n: number): HTMLElement => {
  const area = panel.querySelectorAll<HTMLElement>(".ytloop-fragment-load")[n];
  if (!area) throw new Error(`no row ${n}`);
  return area;
};
const editor = (): HTMLInputElement => {
  const input = panel.querySelector<HTMLInputElement>(".ytloop-note-input");
  if (!input) throw new Error("no editor");
  return input;
};
const typeInto = (value: string): HTMLInputElement => {
  const input = editor();
  fireEvent.change(input, { target: { value } });
  return input;
};
const inAct = (change: () => void): void => {
  act(change);
};

describe("fragment list", () => {
  beforeEach(async () => {
    installChromeMock();
    document.body.innerHTML =
      '<div id="movie_player"><video class="html5-main-video"></video></div>';
    attachVideo();
    await loadGlobal();
    await loadForVideo(VIDEO_ID);
    setPlayerState({ markHistory: emptyHistory() });
    updateSettings({ fragments: normalizeFragments(FRAGMENTS) });
    panel = renderLoopControls();
  });

  afterEach(async () => {
    inAct(() => {
      clearSelection();
      stopEditing();
      setHovered(null);
    });
    removeLoopControls();
    await flushAsync();
    runtime.video = null;
    uninstallChromeMock();
  });

  it("lists every fragment with its range and note", () => {
    expect(rows()[0]?.textContent).toContain("0:10.00 – 0:20.00");
    expect(rows()[0]?.textContent).toContain("intro");
  });

  it("shares the hover of a row with the bars above the progress bar", () => {
    fireEvent.pointerEnter(row(1));
    expect(isHovered("b")).toBe(true);
    expect(rows().map((r) => r.classList.contains("hovered"))).toEqual([false, true, false]);
  });

  it("marks the row of a fragment hovered above the progress bar", () => {
    inAct(() => {
      setHovered("c");
    });
    expect(rows().map((r) => r.classList.contains("hovered"))).toEqual([false, false, true]);
  });

  it("says so when there are no fragments", () => {
    inAct(() => {
      updateSettings({ fragments: [] });
    });
    expect(panel.textContent).toContain("No fragments yet.");
  });

  it("loads a fragment on a click and keeps the same rows so a double click can follow", () => {
    const before = rows();
    fireEvent.click(loadArea(1));
    expect(playerState().settings.start).toBe(30);
    expect(rows()).toEqual(before);
    fireEvent.doubleClick(loadArea(1));
    expect(panel.querySelector(".ytloop-note-input")).not.toBeNull();
  });

  it("marks the fragment that is the current loop", () => {
    fireEvent.click(loadArea(1));
    expect(rows().map((r) => r.classList.contains("current"))).toEqual([false, true, false]);
  });

  it("removes a fragment from the trash button", () => {
    fireEvent.click(row(0).querySelector(".ytloop-fragment-remove") ?? row(0));
    expect(playerState().settings.fragments.map((f) => f.id)).toEqual(["b", "c"]);
    expect(rows()).toHaveLength(2);
  });

  it("turns the rows up to the right-clicked one red and shows the dock", () => {
    fireEvent.click(loadArea(0));
    fireEvent.contextMenu(loadArea(2));
    expect(rows().map((r) => r.classList.contains("current"))).toEqual([true, true, true]);
    expect(panel.querySelector(".ytloop-aside-dock button")?.textContent).toBe("Merge (3)");
  });

  it("drops the dock and returns to the first row when the selection is cleared", () => {
    fireEvent.click(loadArea(0));
    fireEvent.contextMenu(loadArea(1));
    fireEvent.click(panel.querySelectorAll(".ytloop-aside-dock button")[2] ?? panel);
    expect(panel.querySelector(".ytloop-aside-dock")).toBeNull();
    expect(rows().map((r) => r.classList.contains("current"))).toEqual([true, false, false]);
  });

  it("saves the note on Enter and leaves the editor", async () => {
    fireEvent.doubleClick(loadArea(1));
    fireEvent.keyDown(typeInto("chorus"), { key: "Enter" });
    await flushAsync();
    expect(panel.querySelector(".ytloop-note-input")).toBeNull();
    expect(playerState().settings.fragments[1]?.comment).toBe("chorus");
    expect(rows()[1]?.textContent).toContain("chorus");
    expect(panel.querySelector(".being-edited")).toBeNull();
  });

  it("leaves the editor on blur and keeps what was typed", async () => {
    fireEvent.doubleClick(loadArea(1));
    fireEvent.blur(typeInto("bridge"));
    await flushAsync();
    expect(panel.querySelector(".ytloop-note-input")).toBeNull();
    expect(playerState().settings.fragments[1]?.comment).toBe("bridge");
  });

  it("shows what is being typed, live, on the row of the fragment", () => {
    fireEvent.doubleClick(loadArea(1));
    typeInto("typing");
    expect(editor().value).toBe("typing");
    expect(playerState().settings.fragments[1]?.comment).toBe("");
  });

  it("shows a draft typed elsewhere without opening a second editor", () => {
    inAct(() => {
      startEditing("c", "typed on the bar", "timeline");
    });
    expect(rows()[2]?.classList.contains("being-edited")).toBe(true);
    expect(rows()[2]?.textContent).toContain("typed on the bar");
    expect(panel.querySelector(".ytloop-note-input")).toBeNull();
  });

  it("keeps its own editor alive while the selection changes", () => {
    fireEvent.doubleClick(loadArea(1));
    fireEvent.contextMenu(loadArea(0));
    expect(panel.querySelector(".ytloop-note-input")).not.toBeNull();
  });

  it("closes an open editor and keeps its text when the panel goes away", () => {
    fireEvent.doubleClick(loadArea(1));
    typeInto("kept");
    expect(isEditingNote()).toBe(true);
    closeWindows();
    expect(isEditingNote()).toBe(false);
    expect(playerState().settings.fragments[1]?.comment).toBe("kept");
  });
});
