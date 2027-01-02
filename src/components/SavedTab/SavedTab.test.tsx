// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, fireEvent } from "@testing-library/react";

import { defaultVideoSettings, MS_PER_SECOND, type SavedEntry } from "@/core";
import { noteSavedChanged, playerState, setPlayerState } from "@/player";
import { SAVED_LIST_KEY, videoStatsKey } from "@/storage";
import { drawerState, UNDO_SECONDS } from "@/store";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { removeDrawer, renderDrawer, showDrawerTab } from "@/testing/drawer";
import { flushAsync } from "@/testing/flush";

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

const item = (index: number): HTMLElement => {
  const node = items()[index];
  if (!node) throw new Error(`no card ${String(index)}`);
  return node;
};

const settle = async (): Promise<void> => {
  await act(async () => {
    await flushAsync();
    await flushAsync();
  });
};

const reload = async (): Promise<void> => {
  act(() => {
    noteSavedChanged();
  });
  await settle();
};

const click = async (node: Element | null | undefined): Promise<void> => {
  act(() => {
    (node as HTMLElement | null)?.click();
  });
  await settle();
};

const search = async (text: string): Promise<void> => {
  const field = document.getElementById("ytloop-drawer-search");
  if (!field) throw new Error("no search field");
  act(() => {
    fireEvent.change(field, { target: { value: text } });
  });
  await settle();
};

describe("SavedTab", () => {
  beforeEach(async () => {
    mock = installChromeMock({
      [SAVED_LIST_KEY]: [
        entry({ start: 10, end: 20, constEnabled: true, constSpeed: 0.8 }),
        entry({ videoId: OTHER_ID, title: "Another", speedEnabled: true, speedStart: 0.5 }),
      ],
      [videoStatsKey(CURRENT_ID)]: { seconds: PLAYED_SECONDS },
    });
    setPlayerState({ videoId: CURRENT_ID, tags: [] });
    renderDrawer();
    showDrawerTab("saved");
    await settle();
  });

  afterEach(() => {
    vi.useRealTimers();
    removeDrawer();
    uninstallChromeMock();
  });

  it("puts search and sort in one row and names the sort for screen readers", () => {
    const row = document.querySelector(".ytloop-drawer-filter");
    expect(row?.querySelector("#ytloop-drawer-search")).not.toBeNull();
    const sort = row?.querySelector("#ytloop-drawer-sort");
    expect(sort?.getAttribute("aria-label")).toBe("Sort by");
  });

  it("lists every saved video", () => {
    expect(items()).toHaveLength(2);
  });

  it("marks the video being watched", () => {
    expect(item(0).classList.contains("current")).toBe(true);
    expect(item(1).classList.contains("current")).toBe(false);
  });

  it("shows played time for a video that was played and says so when it was not", () => {
    expect(item(0).querySelector(".ytloop-saved-stat")?.textContent).toBe("▶ 1:30 played");
    expect(item(1).querySelector(".ytloop-saved-stat")?.textContent).toBe("Never played");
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
    await reload();
    const notes = [...item(0).querySelectorAll(".ytloop-saved-note")].map((n) => n.textContent);
    expect(notes).toEqual(["the bend", "slide up"]);
  });

  it("leaves the note row out when no fragment carries one", () => {
    expect(item(0).querySelector(".ytloop-saved-notes")).toBeNull();
  });

  it("says so when nothing is saved", async () => {
    mock.store[SAVED_LIST_KEY] = [];
    await reload();
    expect(document.querySelector(".ytloop-empty")?.textContent).toBe("No saved videos yet.");
  });

  it("offers an undo countdown instead of removing at once", async () => {
    await click(item(1).querySelector(".ytloop-saved-del"));
    expect(item(1).querySelector(".ytloop-saved-undo-btn")).not.toBeNull();
    expect((mock.store[SAVED_LIST_KEY] as SavedEntry[]).map((e) => e.videoId)).toEqual([
      CURRENT_ID,
      OTHER_ID,
    ]);
  });

  it("drops a card the moment its countdown runs out", () => {
    vi.useFakeTimers();
    act(() => {
      item(1).querySelector<HTMLElement>(".ytloop-saved-del")?.click();
    });
    for (let i = 0; i < UNDO_SECONDS; i += 1)
      act(() => {
        vi.advanceTimersByTime(MS_PER_SECOND);
      });
    expect(items()).toHaveLength(1);
  });

  it("filters the list by a word from a title", async () => {
    await search("another");
    expect(items()).toHaveLength(1);
    expect(item(0).textContent).toContain("Another");
    expect(drawerState().query).toBe("another");
  });

  it("filters the list by a note written on a fragment", async () => {
    mock.store[SAVED_LIST_KEY] = [
      entry({ title: "First", fragments: [{ id: "a", start: 1, end: 2, comment: "the bend" }] }),
      entry({ videoId: OTHER_ID, title: "Second", fragments: [] }),
    ];
    await reload();
    await search("bend");
    expect(items()).toHaveLength(1);
    expect(item(0).textContent).toContain("First");
  });

  it("says so when the search matches nothing", async () => {
    await search("harmonica");
    expect(document.querySelector(".ytloop-empty")?.textContent).toBe("Nothing matches that.");
  });

  it("sorts by the order picked", async () => {
    mock.store[SAVED_LIST_KEY] = [
      entry({ title: "Beta" }),
      entry({ videoId: OTHER_ID, title: "Alpha" }),
    ];
    await reload();
    const sort = document.getElementById("ytloop-drawer-sort");
    if (!sort) throw new Error("no sort");
    act(() => {
      fireEvent.change(sort, { target: { value: "title" } });
    });
    await settle();
    expect(drawerState().sort).toBe("title");
    expect(item(0).textContent).toContain("Alpha");
  });

  it("filters by a tag and lets go of a filter whose tag no longer exists", async () => {
    mock.store[SAVED_LIST_KEY] = [entry({ tags: [TAG] }), entry({ videoId: OTHER_ID })];
    act(() => {
      setPlayerState({ tags: [{ name: TAG, hue: TAG_HUE }] });
    });
    await reload();
    await click(document.querySelector("#ytloop-drawer-tags .ytloop-tag"));
    expect(items()).toHaveLength(1);
    expect(document.querySelector("#ytloop-drawer-tags .is-selected")).not.toBeNull();

    act(() => {
      setPlayerState({ tags: [] });
    });
    await settle();
    expect(items()).toHaveLength(2);
    expect(document.querySelector(".ytloop-tag-empty")?.textContent).toBe("No tags yet");
  });

  it("reloads the list only while the drawer is open", async () => {
    mock.store[SAVED_LIST_KEY] = [entry({})];
    await click(document.querySelector("#ytloop-drawer .ytloop-minimize"));
    await reload();
    expect(items()).toHaveLength(2);
    showDrawerTab("saved");
    await settle();
    expect(items()).toHaveLength(1);
  });

  it("applies a saved entry to the video already open and closes the drawer", async () => {
    await click(item(0).querySelector(".ytloop-saved-main"));
    expect(playerState().settings.start).toBe(10);
    expect(playerState().settings.end).toBe(20);
    expect(playerState().settings.constSpeed).toBe(0.8);
    expect(drawerState().open).toBe(false);
  });

  it("shows the video's thumbnail on its card and lets it load lazily", () => {
    const thumb = item(1).querySelector<HTMLImageElement>(".ytloop-saved-thumb");
    expect(thumb?.src).toBe(`https://i.ytimg.com/vi/${OTHER_ID}/mqdefault.jpg`);
    expect(thumb?.getAttribute("loading")).toBe("lazy");
  });

  it("loops a note's fragment with the looper switched on", async () => {
    mock.store[SAVED_LIST_KEY] = [
      entry({ fragments: [{ id: "a", start: 3, end: 7, comment: "the bend" }] }),
    ];
    await reload();
    await click(item(0).querySelector(".ytloop-saved-note"));
    expect(playerState().settings.enabled).toBe(true);
    expect(playerState().settings.start).toBe(3);
    expect(playerState().settings.end).toBe(7);
    expect(drawerState().open).toBe(false);
  });

  it("keeps the newest list when an older load finishes last", async () => {
    type Get = (keys: unknown, done: (items: Record<string, unknown>) => void) => void;
    const local = chrome.storage.local as unknown as { get: Get };
    const get = local.get.bind(local);
    let finishStale = (): void => undefined;
    vi.spyOn(local, "get").mockImplementationOnce((keys, done) => {
      get(keys, (items) => {
        finishStale = () => {
          done(items);
        };
      });
    });
    await reload();
    mock.store[SAVED_LIST_KEY] = [];
    await reload();
    act(() => {
      finishStale();
    });
    await settle();
    expect(items()).toHaveLength(0);
    expect(document.querySelector("#ytloop-drawer-list .ytloop-empty")?.textContent).toBe(
      "No saved videos yet.",
    );
  });
});
