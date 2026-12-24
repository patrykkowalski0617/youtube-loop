// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, render } from "@testing-library/react";

import {
  dayKey,
  defaultVideoSettings,
  emptyDay,
  emptyFragmentStats,
  emptyStats,
  type SavedEntry,
  type VideoStats,
} from "@/core";
import { setPlayerState } from "@/player";
import { SAVED_LIST_KEY, videoStatsKey } from "@/storage";
import { resetDrawer, setDrawerOpen, updateDrawer } from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { flushAsync } from "@/testing/flush";

import { StatsTab } from "./StatsTab";

const NOW = new Date("2026-06-15T12:00:00Z");
const CURRENT_ID = "current-video";
const OTHER_ID = "other-video";
const SECONDS = 300;
const REPS = 10;
const HOUR = "09";
const TEMPO = "1.00";
const MONTH_DAYS = 30;
const LONG_AGO = NOW.getTime() - 1_000_000;
const PLAYED_FRAGMENT = { id: "a", start: 0, end: 10, comment: "intro" };
const NEGLECTED_FRAGMENT = { id: "b", start: 20, end: 30, comment: "" };

function practised(over: Partial<VideoStats> = {}): VideoStats {
  return {
    ...emptyStats(),
    seconds: SECONDS,
    reps: REPS,
    firstPlayedAt: NOW.getTime(),
    lastPlayedAt: NOW.getTime(),
    days: {
      [dayKey(NOW)]: {
        ...emptyDay(),
        seconds: SECONDS,
        reps: REPS,
        tempos: { [TEMPO]: REPS },
        hours: { [String(Number(HOUR))]: SECONDS },
      },
    },
    ...over,
  };
}

const entry = (videoId: string, title: string): SavedEntry => ({
  ...defaultVideoSettings(),
  videoId,
  title,
  savedAt: NOW.getTime(),
});

const headings = (): string[] =>
  [...document.querySelectorAll("h4")].map((node) => node.textContent);

const click = (node: Element | null | undefined): void => {
  act(() => {
    (node as HTMLElement | null)?.click();
  });
};

const settle = async (): Promise<void> => {
  await act(async () => {
    await flushAsync();
  });
};

describe("StatsTab", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    installChromeMock({
      [SAVED_LIST_KEY]: [entry(CURRENT_ID, "A song"), entry(OTHER_ID, "Another song")],
      [videoStatsKey(CURRENT_ID)]: practised(),
      [videoStatsKey(OTHER_ID)]: practised(),
    });
    setPlayerState({
      videoId: CURRENT_ID,
      stats: practised({
        fragments: {
          [PLAYED_FRAGMENT.id]: {
            ...emptyFragmentStats(),
            seconds: SECONDS,
            reps: REPS,
            lastPlayedAt: NOW.getTime(),
          },
          [NEGLECTED_FRAGMENT.id]: { ...emptyFragmentStats(), lastPlayedAt: LONG_AGO },
        },
      }),
      statsUndo: null,
      settings: { ...defaultVideoSettings(), fragments: [PLAYED_FRAGMENT, NEGLECTED_FRAGMENT] },
    });
    setDrawerOpen(true);
    render(<StatsTab />);
  });

  afterEach(() => {
    cleanup();
    resetDrawer();
    setPlayerState({ stats: emptyStats(), statsUndo: null, settings: defaultVideoSettings() });
    uninstallChromeMock();
    vi.useRealTimers();
  });

  it("charts the current video with its tempo, hour and fragment bars", () => {
    expect(headings()).toEqual(
      expect.arrayContaining([
        "Practice per day",
        "Repetitions by tempo",
        "When you practise",
        "Fragments",
      ]),
    );
    expect(document.body.textContent).toContain(`${HOUR}:00`);
  });

  it("lists only the hours that were practised", () => {
    const section = [...document.querySelectorAll("section")].find(
      (node) => node.querySelector("h4")?.textContent === "When you practise",
    );
    expect(section?.querySelectorAll(".ytloop-bar-row")).toHaveLength(1);
  });

  it("labels a fragment by its note, fills its bar to its share and counts its repetitions", () => {
    const row = [...document.querySelectorAll(".ytloop-bar-row")].find(
      (node) => node.querySelector(".ytloop-bar-label")?.textContent === PLAYED_FRAGMENT.comment,
    );
    expect(row?.querySelector<HTMLElement>(".ytloop-bar-fill")?.style.width).toBe("100%");
    expect(row?.querySelector(".ytloop-bar-note")?.textContent).toContain(String(REPS));
  });

  it("names an unnamed fragment by its range and marks the neglected one", () => {
    const rows = [...document.querySelectorAll(".ytloop-bar-row")].filter((row) =>
      row.textContent.includes("0:20"),
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]?.querySelector(".ytloop-bar-fill")?.classList.contains("accent")).toBe(true);
  });

  it("says so when the video has not been practised", () => {
    act(() => {
      setPlayerState({ stats: emptyStats() });
    });
    expect(document.querySelector(".ytloop-empty")).not.toBeNull();
  });

  it("switches to every video and ranks them", async () => {
    click(document.querySelectorAll(".ytloop-tab-controls .ytloop-segmented-btn")[1]);
    await settle();
    expect(headings()).toEqual(expect.arrayContaining(["Library", "Most practised"]));
    expect(document.body.textContent).toContain("Another song");
  });

  it("follows the range picked", () => {
    click(document.querySelectorAll(".ytloop-tab-controls .ytloop-segmented-btn")[3]);
    expect(document.querySelectorAll(".ytloop-chart-col")).toHaveLength(MONTH_DAYS);
    expect(document.querySelectorAll(".ytloop-tab-controls .selected")[1]?.textContent).toBe("30d");
  });

  it("offers to take back the last repetition and does so", () => {
    expect(document.querySelector(".ytloop-undo-record")).toBeNull();
    act(() => {
      setPlayerState({ statsUndo: emptyStats() });
    });
    click(document.querySelector(".ytloop-undo-record"));
    expect(document.querySelector(".ytloop-undo-record")).toBeNull();
    expect(document.querySelector(".ytloop-empty")).not.toBeNull();
  });

  it("waits for the drawer to open before reading every video's statistics", async () => {
    act(() => {
      setDrawerOpen(false);
      updateDrawer({ scope: "all" });
    });
    await settle();
    expect(headings()).toEqual([]);
    act(() => {
      setDrawerOpen(true);
    });
    await settle();
    expect(headings()).toContain("Library");
  });

  it("reloads every video's statistics when practice moves on", async () => {
    act(() => {
      updateDrawer({ scope: "all" });
    });
    await settle();
    const before = document.querySelector(".ytloop-stat-grid")?.textContent;
    await act(async () => {
      await chrome.storage.local.set({
        [videoStatsKey(OTHER_ID)]: practised({ seconds: SECONDS * REPS }),
      });
      setPlayerState({ stats: practised() });
      await flushAsync();
    });
    expect(document.querySelector(".ytloop-stat-grid")?.textContent).not.toBe(before);
  });
});
