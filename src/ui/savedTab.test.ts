// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultVideoSettings, type SavedEntry } from "../core";
import { playerState, setPlayerState } from "../player";
import { SAVED_LIST_KEY, videoStatsKey } from "../storage";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { byId } from "./dom";
import { renderSavedList, resetSavedTab } from "./savedTab";
import {
  isSideDrawerOpen,
  mountSideDrawer,
  setActiveTab,
  setSideDrawerOpen,
  unmountSideDrawer,
} from "./sideDrawer";

const CURRENT_ID = "current-video";
const OTHER_ID = "other-video";
const PLAYED_SECONDS = 90;
const TAG = "jazz";
const TAG_HUE = 120;

const entry = (over: Partial<SavedEntry>): SavedEntry => ({
  ...defaultVideoSettings(),
  videoId: CURRENT_ID,
  title: "A song",
  savedAt: 1,
  ...over,
});

let mock: ChromeMock;

const items = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>("#ytloop-drawer-list .ytloop-saved-item"),
];

describe("saved tab", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    mock = installChromeMock({
      [SAVED_LIST_KEY]: [
        entry({ start: 10, end: 20, constEnabled: true, constSpeed: 0.8 }),
        entry({ videoId: OTHER_ID, title: "Another", speedEnabled: true, speedStart: 0.5 }),
      ],
      [videoStatsKey(CURRENT_ID)]: { seconds: PLAYED_SECONDS },
    });
    setPlayerState({ videoId: CURRENT_ID, tags: [] });
    mountSideDrawer();
    setSideDrawerOpen(true);
    setActiveTab("saved");
  });

  afterEach(() => {
    resetSavedTab();
    unmountSideDrawer();
    uninstallChromeMock();
  });

  it("mounts once, handle included", () => {
    mountSideDrawer();
    expect(document.querySelectorAll("#ytloop-drawer")).toHaveLength(1);
    expect(document.getElementById("ytloop-drawer-handle")).not.toBeNull();
  });

  it("puts search and sort in one row and names the sort for screen readers", async () => {
    await renderSavedList();
    const row = document.querySelector(".ytloop-drawer-filter");
    expect(row?.querySelector("#ytloop-drawer-search")).not.toBeNull();
    const sort = row?.querySelector("#ytloop-drawer-sort");
    expect(sort?.getAttribute("aria-label")).toBe("Sort by");
  });

  it("lists every saved video", async () => {
    await renderSavedList();
    expect(items()).toHaveLength(2);
  });

  it("marks the video being watched", async () => {
    await renderSavedList();
    expect(items()[0]?.classList.contains("current")).toBe(true);
    expect(items()[1]?.classList.contains("current")).toBe(false);
  });

  it("shows played time for a video that was played and says so when it was not", async () => {
    await renderSavedList();
    expect(items()[0]?.querySelector(".ytloop-saved-stat")?.textContent).toBe("▶ 1:30 played");
    expect(items()[1]?.querySelector(".ytloop-saved-stat")?.textContent).toBe("Never played");
  });

  it("lists the notes written on that video's fragments", async () => {
    mock.store[SAVED_LIST_KEY] = [
      entry({
        fragments: [
          { id: "a", start: 1, end: 2, comment: "the bend" },
          { id: "b", start: 3, end: 4, comment: "" },
          { id: "c", start: 5, end: 6, comment: "slide up" },
        ],
      }),
    ];
    await renderSavedList();
    const card = items()[0];
    if (!card) throw new Error("No card rendered");
    const notes = [...card.querySelectorAll(".ytloop-saved-note")].map((n) => n.textContent);
    expect(notes).toEqual(["the bend", "slide up"]);
  });

  it("leaves the note row out when no fragment carries one", async () => {
    await renderSavedList();
    expect(items()[0]?.querySelector(".ytloop-saved-notes")).toBeNull();
  });

  it("says so when nothing is saved", async () => {
    mock.store[SAVED_LIST_KEY] = [];
    await renderSavedList();
    expect(document.querySelector(".ytloop-empty")?.textContent).toBe("No saved videos yet.");
  });

  it("offers an undo countdown instead of removing at once", async () => {
    await renderSavedList();
    items()[1]?.querySelector<HTMLElement>(".ytloop-saved-del")?.click();
    await flushAsync();
    expect(items()[1]?.querySelector(".ytloop-saved-undo-btn")).not.toBeNull();
    expect((mock.store[SAVED_LIST_KEY] as SavedEntry[]).map((e) => e.videoId)).toEqual([
      CURRENT_ID,
      OTHER_ID,
    ]);
  });

  it("filters the list by a word from a title", async () => {
    byId(document, "ytloop-drawer-search").setAttribute("value", "");
    const search = byId(document, "ytloop-drawer-search") as HTMLInputElement;
    search.value = "another";
    search.dispatchEvent(new Event("input"));
    await flushAsync();
    expect(items()).toHaveLength(1);
    expect(items()[0]?.textContent).toContain("Another");
  });

  it("filters the list by a note written on a fragment", async () => {
    mock.store[SAVED_LIST_KEY] = [
      entry({ title: "First", fragments: [{ id: "a", start: 1, end: 2, comment: "the bend" }] }),
      entry({ videoId: OTHER_ID, title: "Second", fragments: [] }),
    ];
    const search = byId(document, "ytloop-drawer-search") as HTMLInputElement;
    search.value = "bend";
    search.dispatchEvent(new Event("input"));
    await flushAsync();
    expect(items()).toHaveLength(1);
    expect(items()[0]?.textContent).toContain("First");
  });

  it("says so when the search matches nothing", async () => {
    const search = byId(document, "ytloop-drawer-search") as HTMLInputElement;
    search.value = "harmonica";
    search.dispatchEvent(new Event("input"));
    await flushAsync();
    expect(document.querySelector(".ytloop-empty")?.textContent).toBe("Nothing matches that.");
  });

  it("lets go of a filter whose tag no longer exists", async () => {
    mock.store[SAVED_LIST_KEY] = [entry({ tags: [TAG] }), entry({ videoId: OTHER_ID })];
    setPlayerState({ tags: [{ name: TAG, hue: TAG_HUE }] });
    await renderSavedList();
    byId(document, "ytloop-drawer-tags").querySelector<HTMLElement>(".ytloop-tag")?.click();
    await flushAsync();
    expect(items()).toHaveLength(1);

    setPlayerState({ tags: [] });
    await renderSavedList();
    expect(items()).toHaveLength(2);
  });

  it("opens and closes", () => {
    setSideDrawerOpen(true);
    expect(isSideDrawerOpen()).toBe(true);
    byId(document, "ytloop-drawer").querySelector<HTMLElement>(".ytloop-icon-btn")?.click();
    expect(isSideDrawerOpen()).toBe(false);
  });

  it("applies a saved entry to the video already open", async () => {
    await renderSavedList();
    items()[0]?.querySelector<HTMLElement>(".ytloop-saved-main")?.click();
    await flushAsync();
    expect(playerState().settings.start).toBe(10);
    expect(playerState().settings.end).toBe(20);
    expect(playerState().settings.constSpeed).toBe(0.8);
  });

  it("shows the video's thumbnail on its card", async () => {
    await renderSavedList();
    const thumb = items()[1]?.querySelector<HTMLImageElement>(".ytloop-saved-thumb");
    expect(thumb?.src).toBe(`https://i.ytimg.com/vi/${OTHER_ID}/mqdefault.jpg`);
  });

  it("loops a note's fragment with the looper switched on", async () => {
    mock.store[SAVED_LIST_KEY] = [
      entry({ fragments: [{ id: "a", start: 3, end: 7, comment: "the bend" }] }),
    ];
    await renderSavedList();
    items()[0]?.querySelector<HTMLElement>(".ytloop-saved-note")?.click();
    await flushAsync();
    expect(playerState().settings.enabled).toBe(true);
    expect(playerState().settings.start).toBe(3);
    expect(playerState().settings.end).toBe(7);
    expect(isSideDrawerOpen()).toBe(false);
  });
});
