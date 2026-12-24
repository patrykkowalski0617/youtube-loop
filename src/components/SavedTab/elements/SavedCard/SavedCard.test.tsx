// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StrictMode } from "react";

import { act, cleanup, render } from "@testing-library/react";

import { defaultVideoSettings, emptyPlayedSummary, type SavedEntry } from "@/core";
import { SAVED_LIST_KEY } from "@/storage";
import { clearPendingRemovals, drawerState, isPendingRemoval, setDrawerOpen } from "@/store";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { flushAsync } from "@/testing/flush";

import { SavedCard } from "./SavedCard";

const VIDEO_ID = "doomed-video";
const KEPT_ID = "kept-video";
const ALL_IDS = [VIDEO_ID, KEPT_ID];
const UNDO_SECONDS = 5;
const TICK_MS = 1000;

const entry = (videoId: string): SavedEntry => ({
  ...defaultVideoSettings(),
  videoId,
  title: videoId,
  savedAt: 0,
});

const savedIds = (mock: ChromeMock): string[] =>
  (mock.store[SAVED_LIST_KEY] as SavedEntry[]).map((e) => e.videoId);

const runSeconds = async (count: number): Promise<void> => {
  for (let i = 0; i < count; i += 1)
    await act(async () => {
      vi.advanceTimersByTime(TICK_MS);
      await flushAsync();
    });
};

const card = (): HTMLElement => {
  const node = document.querySelector<HTMLElement>(".ytloop-saved-item");
  if (!node) throw new Error("no card");
  return node;
};

const countdown = (): string | null | undefined =>
  card().querySelector(".ytloop-saved-undo-left")?.textContent;

const click = (selector: string): void => {
  act(() => {
    card().querySelector<HTMLElement>(selector)?.click();
  });
};

let mock: ChromeMock;
let removed: string[];

describe("SavedCard", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    mock = installChromeMock({ [SAVED_LIST_KEY]: ALL_IDS.map(entry) });
    removed = [];
    render(
      <StrictMode>
        <ul>
          <SavedCard
            entry={entry(VIDEO_ID)}
            played={emptyPlayedSummary()}
            onRemoved={(videoId) => {
              removed.push(videoId);
            }}
          />
        </ul>
      </StrictMode>,
    );
  });

  afterEach(() => {
    cleanup();
    clearPendingRemovals();
    vi.useRealTimers();
    uninstallChromeMock();
  });

  it("counts down from the full window and removes the entry when it runs out", async () => {
    click(".ytloop-saved-del");
    expect(card().classList.contains("pending")).toBe(true);
    expect(countdown()).toBe("Removing in 5s");

    await runSeconds(1);
    expect(countdown()).toBe("Removing in 4s");
    expect(savedIds(mock)).toEqual(ALL_IDS);

    await runSeconds(UNDO_SECONDS - 1);
    expect(savedIds(mock)).toEqual([KEPT_ID]);
    expect(removed).toEqual([VIDEO_ID]);
    expect(isPendingRemoval(VIDEO_ID)).toBe(false);
  });

  it("keeps the timing of the drain bar from the moment the countdown began", async () => {
    click(".ytloop-saved-del");
    const row = (): HTMLElement | null => card().querySelector(".ytloop-saved-undo");
    expect(row()?.style.getPropertyValue("--undo-elapsed")).toBe("0s");
    await runSeconds(2);
    expect(row()?.style.getPropertyValue("--undo-elapsed")).toBe("0s");
    expect(row()?.style.getPropertyValue("--undo-duration")).toBe(`${String(UNDO_SECONDS)}s`);
  });

  it("keeps the entry when undo is clicked", async () => {
    click(".ytloop-saved-del");
    click(".ytloop-saved-undo-btn");

    expect(isPendingRemoval(VIDEO_ID)).toBe(false);
    expect(card().querySelector(".ytloop-saved-title")?.textContent).toBe(VIDEO_ID);
    await runSeconds(UNDO_SECONDS + 1);
    expect(savedIds(mock)).toEqual(ALL_IDS);
    expect(removed).toEqual([]);
  });

  it("keeps the drawer open when the delete button is clicked", () => {
    act(() => {
      setDrawerOpen(true);
    });
    click(".ytloop-saved-del");
    expect(drawerState().open).toBe(true);
  });

  it("keeps a click inside the tag row from loading the video", () => {
    act(() => {
      setDrawerOpen(true);
    });
    click(".ytloop-tag-add");
    expect(drawerState().open).toBe(true);
    expect(card().querySelector(".ytloop-tag-input")).not.toBeNull();
  });
});
