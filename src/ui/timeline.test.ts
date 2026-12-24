// @vitest-environment jsdom
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { defaultVideoSettings, normalizeFragments } from "../core";
import { playerState, runtime, setPlayerState, updateSettings } from "../player";
import { clearSelection, isHovered, selectedIds, setHovered } from "../store";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { isEditingNote } from "./noteEditor";
import { removeTimeline, updateTimeline, watchTimelineSelection } from "./timeline";

const DURATION = 200;
const PARENT = { id: "p", start: 0, end: 100, comment: "chorus" };
const SUB = { id: "s", start: 20, end: 30, comment: "" };
const LATER = { id: "l", start: 120, end: 140, comment: "" };

const PLAYER_RECT = { left: 0, top: 0, right: 640, bottom: 360, width: 640, height: 360 };
const BAR_RECT = { left: 12, top: 330, right: 628, bottom: 335, width: 616, height: 5 };

function stubRect(el: Element, rect: Partial<DOMRect>): void {
  el.getBoundingClientRect = () => ({ ...rect, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
}

function mountPlayer(): void {
  document.body.innerHTML = '<div id="movie_player"><div class="ytp-progress-bar"></div></div>';
  const player = document.getElementById("movie_player");
  if (!player) throw new Error("no player");
  stubRect(player, PLAYER_RECT);
  const bar = player.querySelector(".ytp-progress-bar");
  if (bar) stubRect(bar, BAR_RECT);
}

const strip = (): HTMLElement | null => document.getElementById("ytloop-timeline");
const bars = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>(".ytloop-timeline-bar"),
];

let stopWatching: () => void = () => undefined;

beforeAll(() => {
  stopWatching = watchTimelineSelection();
});

afterAll(() => {
  stopWatching();
});

describe("timeline strip", () => {
  beforeEach(() => {
    installChromeMock();
    mountPlayer();
    setPlayerState({ videoId: "video" });
    runtime.video = { duration: DURATION } as HTMLVideoElement;
    setPlayerState({
      settings: {
        ...defaultVideoSettings(),
        fragments: normalizeFragments([PARENT, SUB, LATER]),
      },
    });
  });

  afterEach(() => {
    for (const input of document.querySelectorAll(".ytloop-note-input")) {
      input.dispatchEvent(new FocusEvent("blur"));
    }
    removeTimeline();
    runtime.video = null;
    uninstallChromeMock();
  });

  it("lives in the player, not in the auto-hiding control bar", () => {
    updateTimeline();
    expect(strip()?.parentElement?.id).toBe("movie_player");
  });

  it("places a bar across the share of the video each fragment covers", () => {
    updateTimeline();
    const [first] = bars();
    expect(first?.style.left).toBe("0%");
    expect(first?.style.width).toBe("50%");
    expect(bars()[2]?.style.left).toBe("60%");
  });

  it("stacks an overlapping fragment on its own lane", () => {
    updateTimeline();
    const lanes = bars().map((b) => b.style.getPropertyValue("--ytloop-lane"));
    expect(lanes).toEqual(["0", "1", "0"]);
    expect(strip()?.style.getPropertyValue("--ytloop-lanes")).toBe("2");
  });

  it("aligns itself with the progress bar", () => {
    updateTimeline();
    expect(strip()?.style.left).toBe("12px");
    expect(strip()?.style.width).toBe("616px");
    expect(strip()?.style.bottom).toBe("30px");
  });

  it("marks the fragment currently loaded", () => {
    updateSettings({ start: SUB.start });
    updateSettings({ end: SUB.end });
    updateTimeline();
    const current = bars().filter((b) => b.classList.contains("current"));
    expect(current).toHaveLength(1);
    expect(current[0]?.style.left).toBe("10%");
  });

  it("shows the note on the bar and the gestures in the tooltip", () => {
    updateTimeline();
    expect(bars()[0]?.querySelector(".ytloop-timeline-label")?.textContent).toBe("chorus");
    expect(bars()[0]?.title).toBe(
      "Double-click to edit the note · Right-click to select for merging",
    );
    expect(bars()[1]?.title).toBe("Double-click to add a note · Right-click to select for merging");
  });

  it("gives the longer fragment the lane the strip draws highest", () => {
    updateTimeline();
    const laneOf = (left: string): string =>
      bars()
        .find((b) => b.style.left === left)
        ?.style.getPropertyValue("--ytloop-lane") ?? "";
    expect(laneOf("0%")).toBe("0");
    expect(laneOf("10%")).toBe("1");
  });

  it("edits the note on a double click and saves it on Enter", async () => {
    updateTimeline();
    bars()[1]?.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    const input = bars()[1]?.querySelector<HTMLInputElement>(".ytloop-note-input");
    expect(input).not.toBeNull();
    if (!input) return;
    input.value = "the bend";
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await flushAsync();
    expect(playerState().settings.fragments.find((f) => f.id === SUB.id)?.comment).toBe("the bend");
  });

  it("empties the field from the clear button and keeps the editor open", async () => {
    updateTimeline();
    bars()[0]?.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    const input = bars()[0]?.querySelector<HTMLInputElement>(".ytloop-note-input");
    bars()[0]
      ?.querySelector(".ytloop-note-clear")
      ?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
    await flushAsync();
    expect(input?.value).toBe("");
    expect(document.activeElement).toBe(input);
    expect(isEditingNote()).toBe(true);
    expect(playerState().settings.fragments[0]?.comment).toBe("chorus");
    input?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await flushAsync();
    expect(playerState().settings.fragments[0]?.comment).toBe("");
  });

  it("keeps every kind of key event from reaching the player", () => {
    updateTimeline();
    bars()[1]?.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    const input = bars()[1]?.querySelector(".ytloop-note-input");
    const seen: string[] = [];
    const spy = (e: Event): void => {
      seen.push(e.type);
    };
    for (const type of ["keydown", "keyup", "keypress"]) {
      document.addEventListener(type, spy, true);
      input?.dispatchEvent(new KeyboardEvent(type, { key: " ", bubbles: true }));
      document.removeEventListener(type, spy, true);
    }
    expect(seen).toEqual([]);
  });

  it("reports that a note is being edited, so the space shortcut stands down", async () => {
    updateTimeline();
    expect(isEditingNote()).toBe(false);
    bars()[1]?.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    expect(isEditingNote()).toBe(true);
    bars()[1]?.querySelector(".ytloop-note-input")?.dispatchEvent(new FocusEvent("blur"));
    await flushAsync();
    expect(isEditingNote()).toBe(false);
  });

  it("leaves edit mode when the field loses focus", async () => {
    updateTimeline();
    bars()[0]?.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    expect(bars()[0]?.querySelector(".ytloop-note-input")).not.toBeNull();
    bars()[0]?.querySelector(".ytloop-note-input")?.dispatchEvent(new FocusEvent("blur"));
    await flushAsync();
    expect(bars()[0]?.querySelector(".ytloop-note-input")).toBeNull();
    expect(bars()[0]?.querySelector(".ytloop-timeline-label")?.textContent).toBe("chorus");
  });

  it("restores the bar when the edit is abandoned", async () => {
    updateTimeline();
    bars()[0]?.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    const input = bars()[0]?.querySelector<HTMLInputElement>(".ytloop-note-input");
    input?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await flushAsync();
    expect(bars()[0]?.querySelector(".ytloop-note-input")).toBeNull();
    expect(bars()[0]?.querySelector(".ytloop-timeline-label")?.textContent).toBe("chorus");
  });

  it("loads the fragment when its bar is clicked", () => {
    updateTimeline();
    bars()[1]?.click();
    expect(playerState().settings.start).toBe(SUB.start);
    expect(playerState().settings.end).toBe(SUB.end);
  });

  it("rebuilds only when something it draws changed", () => {
    updateTimeline();
    const first = bars()[0];
    updateTimeline();
    expect(bars()[0]).toBe(first);
    updateSettings({ fragments: normalizeFragments([PARENT]) });
    updateTimeline();
    expect(bars()).toHaveLength(1);
  });

  it("keeps its position when the control bar is hidden and measures zero", () => {
    updateTimeline();
    const bar = document.querySelector(".ytp-progress-bar");
    if (bar) stubRect(bar, { ...BAR_RECT, width: 0 });
    updateTimeline();
    expect(strip()?.style.width).toBe("616px");
  });

  it("stays away when the video has no duration or no fragments", () => {
    runtime.video = { duration: Number.POSITIVE_INFINITY } as HTMLVideoElement;
    updateTimeline();
    expect(strip()).toBeNull();
    runtime.video = { duration: DURATION } as HTMLVideoElement;
    updateSettings({ fragments: [] });
    updateTimeline();
    expect(strip()).toBeNull();
  });
});

describe("timeline hover", () => {
  beforeEach(() => {
    installChromeMock();
    mountPlayer();
    setPlayerState({ videoId: "video" });
    runtime.video = { duration: DURATION } as HTMLVideoElement;
    setPlayerState({
      settings: {
        ...defaultVideoSettings(),
        fragments: normalizeFragments([PARENT, SUB, LATER]),
      },
    });
    updateTimeline();
  });

  afterEach(() => {
    removeTimeline();
    runtime.video = null;
    uninstallChromeMock();
  });

  const hoveredBars = (): (string | undefined)[] =>
    bars()
      .filter((b) => b.classList.contains("hovered"))
      .map((b) => b.dataset.id);

  it("shares the hover of a bar with the rest of the extension", () => {
    bars()
      .find((b) => b.dataset.id === SUB.id)
      ?.dispatchEvent(new Event("pointerenter"));
    expect(isHovered(SUB.id)).toBe(true);
    expect(hoveredBars()).toEqual([SUB.id]);
  });

  it("marks the bar of a fragment hovered elsewhere without rebuilding the strip", () => {
    const before = bars();
    setHovered(LATER.id);
    expect(hoveredBars()).toEqual([LATER.id]);
    expect(bars()).toEqual(before);
  });

  it("drops the hover when the strip goes away", () => {
    setHovered(LATER.id);
    removeTimeline();
    expect(isHovered(LATER.id)).toBe(false);
    expect(strip()).toBeNull();
  });
});

describe("timeline selection", () => {
  const fire = (target: HTMLElement, type: string): void => {
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));
  };

  beforeEach(() => {
    installChromeMock();
    mountPlayer();
    setPlayerState({ videoId: "video" });
    runtime.video = { duration: DURATION } as HTMLVideoElement;
    setPlayerState({
      settings: {
        ...defaultVideoSettings(),
        fragments: normalizeFragments([PARENT, SUB, LATER]),
      },
    });
    updateTimeline();
  });

  afterEach(() => {
    clearSelection();
    removeTimeline();
    runtime.video = null;
    uninstallChromeMock();
  });

  it("selects a bar on a right click", () => {
    const [first] = bars();
    if (first) fire(first, "contextmenu");
    expect(bars()[0]?.classList.contains("selected")).toBe(true);
    expect(bars()[1]?.classList.contains("selected")).toBe(false);
  });

  it("offers the merge dock once something is selected and merges at two", () => {
    expect(document.querySelector(".ytloop-selection-dock")).toBeNull();
    const [first, , third] = bars();
    if (first) fire(first, "contextmenu");
    if (third) fire(third, "contextmenu");
    const merge = document.querySelector<HTMLButtonElement>(".ytloop-dock-merge");
    expect(merge?.disabled).toBe(false);
    merge?.click();
    expect(playerState().settings.fragments.map((f) => [f.start, f.end])).toEqual([
      [0, 140],
      [20, 30],
    ]);
    expect(selectedIds()).toEqual([]);
  });

  it("clears the selection from the dock", () => {
    const [first] = bars();
    if (first) fire(first, "contextmenu");
    document.querySelectorAll<HTMLButtonElement>(".ytloop-dock-btn")[1]?.click();
    expect(selectedIds()).toEqual([]);
    expect(document.querySelector(".ytloop-selection-dock")).toBeNull();
  });
});
