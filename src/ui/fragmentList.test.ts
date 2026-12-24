// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { emptyHistory, normalizeFragments } from "../core";
import {
  attachVideo,
  loadForVideo,
  loadGlobal,
  notify,
  playerState,
  runtime,
  setPlayerState,
  updateSettings,
} from "../player";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { clearSelection, isHovered, setHovered, startEditing, stopEditing } from "./fragmentState";
import { isEditingNote } from "./noteEditor";
import { mountPanel, unmountPanel } from "./panel";

const VIDEO_ID = "video";
const FRAGMENTS = [
  { id: "a", start: 10, end: 20, comment: "intro" },
  { id: "b", start: 30, end: 40, comment: "" },
  { id: "c", start: 50, end: 60, comment: "outro" },
];

let panel: HTMLElement;

const rows = (): HTMLElement[] => [...panel.querySelectorAll<HTMLElement>(".ytloop-fragment-row")];
const loadArea = (n: number): HTMLElement => {
  const area = panel.querySelectorAll<HTMLElement>(".ytloop-fragment-load")[n];
  if (!area) throw new Error(`no row ${n}`);
  return area;
};
const refreshList = (): void => {
  notify("fragments");
};
const fire = (target: HTMLElement, type: string): void => {
  target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));
};
const typeInto = (value: string): HTMLInputElement => {
  const input = panel.querySelector<HTMLInputElement>(".ytloop-note-input");
  if (!input) throw new Error("no editor");
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  return input;
};

describe("fragment list", () => {
  beforeEach(async () => {
    installChromeMock();
    document.body.innerHTML =
      '<div id="movie_player"><video class="html5-main-video"></video></div>';
    attachVideo();
    await loadGlobal();
    await loadForVideo(VIDEO_ID);
    setPlayerState({ fragmentHistory: emptyHistory() });
    updateSettings({ fragments: normalizeFragments(FRAGMENTS) });
    const mounted = mountPanel();
    if (!mounted) throw new Error("panel did not mount");
    panel = mounted;
    notify("settings");
  });

  afterEach(async () => {
    clearSelection();
    stopEditing();
    setHovered(null);
    unmountPanel();
    await flushAsync();
    runtime.video = null;
    uninstallChromeMock();
  });

  it("lists every fragment with its range and note", () => {
    refreshList();
    expect(rows()[0]?.textContent).toContain("0:10.00 – 0:20.00");
    expect(rows()[0]?.textContent).toContain("intro");
  });

  it("shares the hover of a row with the bars above the progress bar", () => {
    refreshList();
    rows()[1]?.dispatchEvent(new Event("pointerenter"));
    expect(isHovered("b")).toBe(true);
    expect(rows().map((r) => r.classList.contains("hovered"))).toEqual([false, true, false]);
  });

  it("marks the row of a fragment hovered above the progress bar", () => {
    refreshList();
    setHovered("c");
    expect(rows().map((r) => r.classList.contains("hovered"))).toEqual([false, false, true]);
  });

  it("says so when there are no fragments", () => {
    updateSettings({ fragments: [] });
    refreshList();
    expect(panel.querySelector(".ytloop-aside")?.textContent).toContain("No fragments yet.");
  });

  it("loads a fragment on a click and keeps the same rows so a double click can follow", () => {
    refreshList();
    const before = rows();
    fire(loadArea(1), "click");
    expect(playerState().settings.start).toBe(30);
    expect(rows()).toEqual(before);
    fire(loadArea(1), "dblclick");
    expect(panel.querySelector(".ytloop-note-input")).not.toBeNull();
  });

  it("marks the fragment that is the current loop", () => {
    refreshList();
    fire(loadArea(1), "click");
    expect(rows().map((r) => r.classList.contains("current"))).toEqual([false, true, false]);
  });

  it("removes a fragment from the trash button", () => {
    refreshList();
    rows()[0]?.querySelector<HTMLElement>(".ytloop-fragment-remove")?.click();
    expect(playerState().settings.fragments.map((f) => f.id)).toEqual(["b", "c"]);
    expect(rows()).toHaveLength(2);
  });

  it("selects a row on a right click and shows the selection dock", () => {
    refreshList();
    fire(loadArea(0), "contextmenu");
    expect(rows()[0]?.classList.contains("selected")).toBe(true);
    expect(panel.querySelector(".ytloop-aside-dock")).not.toBeNull();
    fire(loadArea(2), "contextmenu");
    expect(panel.querySelector(".ytloop-aside-dock button")?.textContent).toBe("Merge (2)");
  });

  it("drops the dock when the selection is cleared", () => {
    refreshList();
    fire(loadArea(0), "contextmenu");
    panel.querySelectorAll<HTMLElement>(".ytloop-aside-dock button")[1]?.click();
    expect(panel.querySelector(".ytloop-aside-dock")).toBeNull();
    expect(rows()[0]?.classList.contains("selected")).toBe(false);
  });

  it("saves the note on Enter and leaves the editor", async () => {
    refreshList();
    fire(loadArea(1), "dblclick");
    typeInto("chorus").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await flushAsync();
    expect(panel.querySelector(".ytloop-note-input")).toBeNull();
    expect(playerState().settings.fragments[1]?.comment).toBe("chorus");
    expect(rows()[1]?.textContent).toContain("chorus");
    expect(panel.querySelector(".being-edited")).toBeNull();
  });

  it("leaves the editor on blur and keeps what was typed", async () => {
    refreshList();
    fire(loadArea(1), "dblclick");
    typeInto("bridge").dispatchEvent(new FocusEvent("blur"));
    await flushAsync();
    expect(panel.querySelector(".ytloop-note-input")).toBeNull();
    expect(playerState().settings.fragments[1]?.comment).toBe("bridge");
  });

  it("shows what is being typed, live, on the row of the fragment", () => {
    refreshList();
    fire(loadArea(1), "dblclick");
    typeInto("typing");
    expect(panel.querySelector(".ytloop-note-input")).not.toBeNull();
    expect(playerState().settings.fragments[1]?.comment).toBe("");
  });

  it("shows a draft typed elsewhere without opening a second editor", () => {
    refreshList();
    startEditing("c", "typed on the bar");
    expect(rows()[2]?.classList.contains("being-edited")).toBe(true);
    expect(rows()[2]?.textContent).toContain("typed on the bar");
    expect(panel.querySelector(".ytloop-note-input")).toBeNull();
  });

  it("keeps its own editor alive while the selection changes", () => {
    refreshList();
    fire(loadArea(1), "dblclick");
    fire(loadArea(0), "contextmenu");
    expect(panel.querySelector(".ytloop-note-input")).not.toBeNull();
  });

  it("closes an open editor and keeps its text when the panel goes away", () => {
    refreshList();
    fire(loadArea(1), "dblclick");
    typeInto("kept");
    expect(isEditingNote()).toBe(true);
    unmountPanel();
    expect(isEditingNote()).toBe(false);
    expect(playerState().settings.fragments[1]?.comment).toBe("kept");
  });
});
