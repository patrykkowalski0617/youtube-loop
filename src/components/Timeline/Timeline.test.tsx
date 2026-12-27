// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StrictMode } from "react";

import { act, cleanup, fireEvent, render } from "@testing-library/react";

import { isFocused } from "@/components/ui";
import { defaultVideoSettings, emptyHistory, normalizeFragments } from "@/core";
import { playerState, setPlayerState, updateSettings } from "@/player";
import {
  clearSelection,
  isEditingNote,
  isHovered,
  notePageChanged,
  selectedGroup,
  setHovered,
  startEditing,
  stopEditing,
} from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { normalizedTree } from "@/testing/domTree";
import { flushAsync } from "@/testing/flush";

import { Timeline } from "./Timeline";

const DURATION = 200;
const START = 50;
const END = 150;
const WATCH_URL = "/watch?v=video";
const HOME_URL = "/";
const SURFACE_ID = "ytloop-timeline-surface";
const PARENT = { id: "parent", start: 0, end: 100, comment: "chorus" };
const SUB = { id: "sub", start: 20, end: 30, comment: "" };
const LATER = { id: "later", start: 120, end: 140, comment: "" };
const PLAYER_MARKUP =
  '<div id="movie_player"><div class="ytp-progress-bar"></div><div class="ytp-right-controls"></div></div>';
const PLAYER_RECT = { left: 0, top: 0, right: 640, bottom: 360, width: 640, height: 360 };
const BAR_RECT = { left: 12, top: 330, right: 628, bottom: 335, width: 616, height: 5 };
const RESIZED_BAR_RECT = { ...BAR_RECT, left: 24, width: 592 };
const NEXT_PLACEMENT_MS = 700;

const golden = (name: string): string => `../../testing/golden/${name}.tree`;

function stubRect(el: Element, rect: Partial<DOMRect>): void {
  el.getBoundingClientRect = () => ({ ...rect, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
}

function player(): HTMLElement {
  const node = document.getElementById("movie_player");
  if (!node) throw new Error("no player");
  return node;
}

const surface = (): ShadowRoot | null => document.getElementById(SURFACE_ID)?.shadowRoot ?? null;
const strip = (): HTMLElement | null => surface()?.getElementById("ytloop-timeline") ?? null;
const inStrip = (selector: string): Element | null => surface()?.querySelector(selector) ?? null;
const bars = (): HTMLElement[] => [
  ...(surface()?.querySelectorAll<HTMLElement>(".ytloop-timeline-bar") ?? []),
];
const bar = (id: string): HTMLElement => {
  const found = bars().find((b) => b.dataset.id === id);
  if (!found) throw new Error(`no bar ${id}`);
  return found;
};
const editorIn = (id: string): HTMLInputElement => {
  const input = bar(id).querySelector<HTMLInputElement>(".ytloop-note-input");
  if (!input) throw new Error(`no editor on ${id}`);
  return input;
};
const commentOf = (id: string): string | undefined =>
  playerState().settings.fragments.find((f) => f.id === id)?.comment;
const hoveredBars = (): (string | undefined)[] =>
  bars()
    .filter((b) => b.classList.contains("hovered"))
    .map((b) => b.dataset.id);
const inAct = (change: () => void): void => {
  act(change);
};

function renderTimeline(): void {
  render(
    <StrictMode>
      <Timeline />
    </StrictMode>,
  );
}

describe("Timeline", () => {
  beforeEach(() => {
    installChromeMock();
    window.history.pushState({}, "", WATCH_URL);
    document.body.innerHTML = PLAYER_MARKUP;
    stubRect(player(), PLAYER_RECT);
    const progress = player().querySelector(".ytp-progress-bar");
    if (progress) stubRect(progress, BAR_RECT);
    setPlayerState({
      videoId: "video",
      duration: DURATION,
      fragmentHistory: emptyHistory(),
      settings: {
        ...defaultVideoSettings(),
        enabled: true,
        start: START,
        end: END,
        fragments: normalizeFragments([PARENT, SUB, LATER]),
      },
    });
    renderTimeline();
  });

  afterEach(async () => {
    inAct(() => {
      stopEditing();
      clearSelection();
      setHovered(null);
    });
    cleanup();
    await flushAsync();
    setPlayerState({ duration: null, videoId: null });
    window.history.pushState({}, "", HOME_URL);
    uninstallChromeMock();
  });

  it("matches the golden tree with nested fragments, one hovered", async () => {
    inAct(() => {
      setHovered(SUB.id);
    });
    await expect(normalizedTree(player())).toMatchFileSnapshot(golden("timelineStrip"));
  });

  it("lives in the player, not in the auto-hiding control bar", () => {
    expect(document.getElementById(SURFACE_ID)?.parentElement?.id).toBe("movie_player");
    expect(strip()).not.toBeNull();
  });

  it("places a bar across the share of the video each fragment covers", () => {
    expect(bar(PARENT.id).style.left).toBe("0%");
    expect(bar(PARENT.id).style.width).toBe("50%");
    expect(bar(LATER.id).style.left).toBe("60%");
  });

  it("stacks an overlapping fragment on its own lane, the longer one highest", () => {
    expect(bar(PARENT.id).style.getPropertyValue("--ytloop-lane")).toBe("0");
    expect(bar(SUB.id).style.getPropertyValue("--ytloop-lane")).toBe("1");
    expect(bar(LATER.id).style.getPropertyValue("--ytloop-lane")).toBe("0");
    expect(strip()?.style.getPropertyValue("--ytloop-lanes")).toBe("2");
  });

  it("aligns itself with the progress bar", () => {
    expect(strip()?.style.left).toBe("12px");
    expect(strip()?.style.width).toBe("616px");
    expect(strip()?.style.bottom).toBe("30px");
  });

  it("follows the progress bar when the player changes size", async () => {
    const progress = player().querySelector(".ytp-progress-bar");
    if (progress) stubRect(progress, RESIZED_BAR_RECT);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, NEXT_PLACEMENT_MS));
    });
    expect(strip()?.style.left).toBe("24px");
    expect(strip()?.style.width).toBe("592px");
  });

  it("marks the fragment currently loaded", () => {
    inAct(() => {
      updateSettings({ start: SUB.start, end: SUB.end });
    });
    const current = bars().filter((b) => b.classList.contains("current"));
    expect(current.map((b) => b.dataset.id)).toEqual([SUB.id]);
  });

  it("shows the note on the bar and the gestures in the tooltip", () => {
    expect(bar(PARENT.id).querySelector(".ytloop-timeline-label")?.textContent).toBe("chorus");
    expect(bar(PARENT.id).title).toBe("Double-click to edit the note · Right-click to select");
    expect(bar(SUB.id).title).toBe("Double-click to add a note · Right-click to select");
  });

  it("loads the fragment when its bar is clicked", () => {
    fireEvent.click(bar(SUB.id));
    expect(playerState().settings.start).toBe(SUB.start);
    expect(playerState().settings.end).toBe(SUB.end);
  });

  it("keeps a click inside the strip from reaching the player", () => {
    let reached = false;
    player().addEventListener("click", () => {
      reached = true;
    });
    fireEvent.click(bar(SUB.id));
    expect(reached).toBe(false);
  });

  it("edits the note on a double click, focused, and saves it on Enter", async () => {
    fireEvent.doubleClick(bar(SUB.id));
    const input = editorIn(SUB.id);
    expect(isFocused(input)).toBe(true);
    fireEvent.change(input, { target: { value: "the bend" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await flushAsync();
    expect(commentOf(SUB.id)).toBe("the bend");
    expect(bar(SUB.id).querySelector(".ytloop-note-input")).toBeNull();
  });

  it("empties the field from the clear button and keeps the editor open", async () => {
    fireEvent.doubleClick(bar(PARENT.id));
    const input = editorIn(PARENT.id);
    expect(input.value).toBe("chorus");
    const clear = bar(PARENT.id).querySelector(".ytloop-note-clear");
    if (clear) fireEvent.pointerDown(clear);
    await flushAsync();
    expect(input.value).toBe("");
    expect(isFocused(input)).toBe(true);
    expect(isEditingNote()).toBe(true);
    expect(commentOf(PARENT.id)).toBe("chorus");
    fireEvent.keyDown(input, { key: "Enter" });
    await flushAsync();
    expect(commentOf(PARENT.id)).toBe("");
  });

  it("keeps every kind of key event from reaching the player", () => {
    fireEvent.doubleClick(bar(SUB.id));
    const input = editorIn(SUB.id);
    const seen: string[] = [];
    const spy = (e: Event): void => {
      seen.push(e.type);
    };
    for (const type of ["keydown", "keyup", "keypress"]) {
      document.addEventListener(type, spy, true);
      input.dispatchEvent(new KeyboardEvent(type, { key: " ", bubbles: true }));
      document.removeEventListener(type, spy, true);
    }
    expect(seen).toEqual([]);
  });

  it("reports that a note is being edited and leaves edit mode on blur", async () => {
    expect(isEditingNote()).toBe(false);
    fireEvent.doubleClick(bar(PARENT.id));
    expect(isEditingNote()).toBe(true);
    fireEvent.blur(editorIn(PARENT.id));
    await flushAsync();
    expect(isEditingNote()).toBe(false);
    expect(bar(PARENT.id).querySelector(".ytloop-timeline-label")?.textContent).toBe("chorus");
  });

  it("restores the bar when the edit is abandoned", async () => {
    fireEvent.doubleClick(bar(PARENT.id));
    const input = editorIn(PARENT.id);
    fireEvent.change(input, { target: { value: "dropped" } });
    fireEvent.keyDown(input, { key: "Escape" });
    await flushAsync();
    expect(bar(PARENT.id).querySelector(".ytloop-note-input")).toBeNull();
    expect(commentOf(PARENT.id)).toBe("chorus");
  });

  it("shows a draft typed in the list, live, without opening a second editor", () => {
    inAct(() => {
      startEditing(SUB.id, "from the list", "list");
    });
    expect(bar(SUB.id).classList.contains("being-edited")).toBe(true);
    expect(bar(SUB.id).textContent).toBe("from the list");
    expect(inStrip(".ytloop-note-input")).toBeNull();
  });

  it("saves an open editor when the strip goes away", () => {
    fireEvent.doubleClick(bar(SUB.id));
    fireEvent.change(editorIn(SUB.id), { target: { value: "kept" } });
    inAct(() => {
      setPlayerState({ duration: null });
    });
    expect(isEditingNote()).toBe(false);
    expect(commentOf(SUB.id)).toBe("kept");
  });

  it("keeps its bar nodes while the fragments stay the same", () => {
    const first = bar(PARENT.id);
    inAct(() => {
      updateSettings({ start: SUB.start });
    });
    expect(bar(PARENT.id)).toBe(first);
    inAct(() => {
      updateSettings({
        fragments: normalizeFragments([PARENT]),
        start: PARENT.start,
        end: PARENT.end,
      });
    });
    expect(bars()).toHaveLength(1);
  });

  it("stays away when the video has no duration or no fragments", () => {
    inAct(() => {
      setPlayerState({ duration: null });
    });
    expect(strip()).toBeNull();
    inAct(() => {
      setPlayerState({ duration: DURATION });
      updateSettings({ fragments: [], start: null, end: null });
    });
    expect(strip()).toBeNull();
  });

  it("shows an unsaved range as a draft bar that does nothing when clicked", () => {
    const draft = bar("draft");
    expect(draft.classList.contains("is-draft")).toBe(true);
    const clicked = vi.fn();
    player().addEventListener("click", clicked);
    fireEvent.click(draft);
    fireEvent.doubleClick(draft);
    fireEvent.contextMenu(draft);
    expect(clicked).not.toHaveBeenCalled();
    expect(isEditingNote()).toBe(false);
    expect(playerState().settings.start).toBe(START);
  });

  it("drops the draft bar once the range is a saved fragment", () => {
    inAct(() => {
      updateSettings({ start: LATER.start, end: LATER.end });
    });
    expect(bars().map((b) => b.dataset.id)).not.toContain("draft");
  });

  it("leaves the player when the viewer leaves the watch page", () => {
    inAct(() => {
      window.history.pushState({}, "", HOME_URL);
      notePageChanged();
    });
    expect(strip()).toBeNull();
  });

  it("shares the hover of a bar with the rest of the extension", () => {
    fireEvent.pointerEnter(bar(SUB.id));
    expect(isHovered(SUB.id)).toBe(true);
    expect(hoveredBars()).toEqual([SUB.id]);
    fireEvent.pointerLeave(bar(SUB.id));
    expect(isHovered(SUB.id)).toBe(false);
  });

  it("leaves a hover taken over by another bar alone when the first is left", () => {
    fireEvent.pointerEnter(bar(SUB.id));
    fireEvent.pointerEnter(bar(LATER.id));
    fireEvent.pointerLeave(bar(SUB.id));
    expect(isHovered(LATER.id)).toBe(true);
  });

  it("marks the bar of a fragment hovered elsewhere without rebuilding the strip", () => {
    const before = bars();
    inAct(() => {
      setHovered(LATER.id);
    });
    expect(hoveredBars()).toEqual([LATER.id]);
    expect(bars()).toEqual(before);
  });

  it("drops the hover and the selection when the strip goes away", () => {
    fireEvent.click(bar(SUB.id));
    fireEvent.contextMenu(bar(LATER.id));
    inAct(() => {
      setHovered(LATER.id);
    });
    inAct(() => {
      setPlayerState({ duration: null });
    });
    expect(isHovered(LATER.id)).toBe(false);
    expect(selectedGroup()).toBeNull();
  });

  it("turns every bar up to the right-clicked one red and keeps the browser menu away", () => {
    fireEvent.click(bar(SUB.id));
    const event = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
    act(() => {
      bar(LATER.id).dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
    const red = bars().filter((b) => b.classList.contains("current"));
    expect(red.map((b) => b.dataset.id).sort()).toEqual([LATER.id, SUB.id]);
    expect(playerState().settings.start).toBe(SUB.start);
    expect(playerState().settings.end).toBe(LATER.end);
  });

  it("puts the merge dock under the earliest selected bar and merges", () => {
    expect(inStrip(".ytloop-selection-dock")).toBeNull();
    fireEvent.click(bar(LATER.id));
    fireEvent.contextMenu(bar(SUB.id));
    const merge = inStrip(".ytloop-timeline-dock .ytloop-dock-merge");
    if (!(merge instanceof HTMLButtonElement)) throw new Error("no merge button");
    expect(merge.parentElement?.style.left).toBe("10%");
    fireEvent.click(merge);
    expect(playerState().settings.fragments.map((f) => [f.start, f.end])).toEqual([
      [0, 100],
      [20, 140],
    ]);
    expect(selectedGroup()).toBeNull();
  });

  it("forgets the group once one of its ends is removed", () => {
    fireEvent.click(bar(SUB.id));
    fireEvent.contextMenu(bar(LATER.id));
    inAct(() => {
      updateSettings({ fragments: normalizeFragments([PARENT, SUB]) });
    });
    expect(selectedGroup()).toBeNull();
  });
});
