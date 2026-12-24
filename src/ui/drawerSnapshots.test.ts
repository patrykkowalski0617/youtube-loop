// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { dayKey, defaultVideoSettings, emptyDay, emptyStats, type SavedEntry } from "../core";
import { setPlayerState } from "../player";
import { SAVED_LIST_KEY, videoStatsKey } from "../storage";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { normalizedTree } from "../testing/domTree";
import { flushAsync } from "../testing/flush";

import { resetSavedTab } from "./savedTab";
import { mountSideDrawer, setActiveTab, setSideDrawerOpen, unmountSideDrawer } from "./sideDrawer";

const NOW = new Date("2026-06-15T12:00:00Z");
const CURRENT_ID = "current-video";
const OTHER_ID = "other-video";
const PLAYED_SECONDS = 540;
const REPS = 12;
const TAG = "jazz";

const golden = (name: string): string => `../testing/golden/${name}.tree`;

const entry = (over: Partial<SavedEntry>): SavedEntry => ({
  ...defaultVideoSettings(),
  videoId: CURRENT_ID,
  title: "A song",
  savedAt: NOW.getTime(),
  ...over,
});

function practisedToday() {
  return {
    ...emptyStats(),
    seconds: PLAYED_SECONDS,
    reps: REPS,
    firstPlayedAt: NOW.getTime(),
    lastPlayedAt: NOW.getTime(),
    days: { [dayKey(NOW)]: { ...emptyDay(), seconds: PLAYED_SECONDS, reps: REPS } },
  };
}

function drawerTree(): string {
  const drawer = document.getElementById("ytloop-drawer");
  const dock = document.getElementById("ytloop-drawer-dock");
  if (!drawer || !dock) throw new Error("drawer did not mount");
  return normalizedTree(dock) + normalizedTree(drawer);
}

async function openTab(tab: "saved" | "stats" | "settings"): Promise<string> {
  setSideDrawerOpen(true);
  setActiveTab(tab);
  await flushAsync();
  await flushAsync();
  return drawerTree();
}

describe("drawer snapshots", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    document.body.innerHTML = "";
    installChromeMock({
      [SAVED_LIST_KEY]: [
        entry({ start: 10, end: 20, constEnabled: true, constSpeed: 0.8, tags: [TAG] }),
        entry({ videoId: OTHER_ID, title: "Another", speedEnabled: true, speedStart: 0.5 }),
      ],
      [videoStatsKey(CURRENT_ID)]: practisedToday(),
    });
    setPlayerState({ videoId: CURRENT_ID, tags: [], stats: practisedToday() });
    mountSideDrawer();
  });

  afterEach(() => {
    resetSavedTab();
    setActiveTab("saved");
    unmountSideDrawer();
    uninstallChromeMock();
    vi.useRealTimers();
  });

  it("closed", async () => {
    await expect(drawerTree()).toMatchFileSnapshot(golden("drawerClosed"));
  });

  it("saved tab with two entries", async () => {
    await expect(await openTab("saved")).toMatchFileSnapshot(golden("drawerSaved"));
  });

  it("stats tab for the current video", async () => {
    await expect(await openTab("stats")).toMatchFileSnapshot(golden("drawerStats"));
  });

  it("settings tab", async () => {
    await expect(await openTab("settings")).toMatchFileSnapshot(golden("drawerSettings"));
  });
});
