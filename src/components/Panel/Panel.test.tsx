// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, fireEvent } from "@testing-library/react";

import {
  defaultGlobalSettings,
  emptyHistory,
  normalizeFragments,
  SCRUB_PIXELS_PER_STEP,
  TIME_SCRUB_STEP,
} from "@/core";
import { setLanguage } from "@/i18n";
import {
  attachVideo,
  loadForVideo,
  loadGlobal,
  playerState,
  removeFragment,
  runtime,
  setPlayerState,
  updateSettings,
} from "@/player";
import { SAVED_LIST_KEY } from "@/storage";
import { autoOpenPanel, togglePanel } from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { panelNode, removePanel, renderPanel, showPanel } from "@/testing/panel";

import { REDO_ID, UNDO_ID } from "./helpers";

const VIDEO_ID = "test-video";
const START = 10;
const END = 20;
const DURATION = 60;
const TAIL_MS = 1000;
const PANEL_FLASH_MS = 900;
const ADDED_FLASH_MS = 1200;
const VIEWPORT_WIDTH = 1000;
const VIEWPORT_HEIGHT = 800;
const PANEL_WIDTH = 300;
const PANEL_HEIGHT = 400;
const FAR_CORNER = 1;
const RAMP = { speedStart: 0.5, speedTarget: 0.9, speedStep: 0.1 };

const calls = { play: 0, pause: 0 };

function mountVideo(): HTMLVideoElement {
  calls.play = 0;
  calls.pause = 0;
  const player = document.createElement("div");
  player.id = "movie_player";
  const video = document.createElement("video");
  video.className = "html5-main-video";
  Object.defineProperty(video, "duration", { value: DURATION, configurable: true });
  let paused = true;
  Object.defineProperty(video, "paused", { get: () => paused, configurable: true });
  video.play = () => {
    paused = false;
    calls.play += 1;
    return Promise.resolve();
  };
  video.pause = () => {
    paused = true;
    calls.pause += 1;
  };
  player.appendChild(video);
  document.body.appendChild(player);
  return video;
}

const node = (id: string): HTMLElement => {
  const found = document.getElementById(id);
  if (!found) throw new Error(`no #${id}`);
  return found;
};

const field = (id: string): HTMLInputElement => node(id) as HTMLInputElement;

const click = (id: string): void => {
  act(() => {
    node(id).click();
  });
};

const sizePanel = (panel: HTMLElement): void => {
  Object.defineProperty(panel, "offsetWidth", { value: PANEL_WIDTH, configurable: true });
  Object.defineProperty(panel, "offsetHeight", { value: PANEL_HEIGHT, configurable: true });
};

const resize = (width: number, height: number): void => {
  window.innerWidth = width;
  window.innerHeight = height;
};

describe("Panel", () => {
  let video: HTMLVideoElement;
  let panel: HTMLElement;

  beforeEach(async () => {
    vi.useFakeTimers();
    installChromeMock();
    document.body.innerHTML = "";
    resize(VIEWPORT_WIDTH, VIEWPORT_HEIGHT);
    video = mountVideo();
    attachVideo();
    await loadGlobal();
    await loadForVideo(VIDEO_ID);
    setPlayerState({ fragmentHistory: emptyHistory() });
    panel = renderPanel();
  });

  afterEach(() => {
    removePanel();
    act(() => {
      setLanguage("en");
    });
    runtime.video = null;
    uninstallChromeMock();
    vi.useRealTimers();
  });

  it("mounts hidden and shows on demand", () => {
    expect(panel.hidden).toBe(true);
    showPanel(true);
    expect(panelNode().hidden).toBe(false);
  });

  it("captures start and end from the video and enables the loop", () => {
    video.currentTime = START;
    click("ytloop-set-start");
    video.currentTime = END;
    click("ytloop-set-end");
    expect(playerState().settings).toMatchObject({ start: START, end: END });
    expect(field("ytloop-start").value).toBe("0:10.00");
    expect(field("ytloop-end").value).toBe("0:20.00");

    click("ytloop-enable");
    expect(playerState().settings.enabled).toBe(true);
    expect(node("ytloop-enable").getAttribute("aria-pressed")).toBe("true");
  });

  it("pauses for the gap at the end of the segment, then restarts from the start", () => {
    act(() => {
      updateSettings({ start: START, end: END, enabled: true });
    });
    video.currentTime = END;
    act(() => {
      video.dispatchEvent(new Event("timeupdate"));
    });
    expect(calls.pause).toBe(1);
    expect(runtime.inTail).toBe(true);
    act(() => {
      vi.advanceTimersByTime(TAIL_MS);
    });
    expect(video.currentTime).toBe(START);
    expect(calls.play).toBe(1);
  });

  it("saves the marked range as a fragment and flashes the button", () => {
    video.currentTime = START;
    click("ytloop-set-start");
    video.currentTime = END;
    click("ytloop-set-end");
    click("ytloop-frag-add");
    expect(playerState().settings.fragments).toEqual([
      expect.objectContaining({ start: START, end: END, comment: "" }),
    ]);
    expect(node("ytloop-frag-add").classList.contains("is-added")).toBe(true);
    act(() => {
      vi.advanceTimersByTime(ADDED_FLASH_MS);
    });
    expect(node("ytloop-frag-add").classList.contains("is-added")).toBe(false);
  });

  it("saves the video without a fragment when no range is marked", async () => {
    const mock = installChromeMock({ [SAVED_LIST_KEY]: [] });
    click("ytloop-frag-add");
    expect(playerState().settings.fragments).toEqual([]);
    await vi.waitFor(() => {
      expect(mock.store[SAVED_LIST_KEY]).toEqual([
        expect.objectContaining({ videoId: VIDEO_ID, fragments: [] }),
      ]);
    });
  });

  it("plays and pauses with one button that swaps its icon and label", () => {
    const label = (): string | null => node("ytloop-play").getAttribute("aria-label");
    expect(label()).toBe("Play");
    click("ytloop-play");
    act(() => {
      video.dispatchEvent(new Event("play"));
    });
    expect(calls.play).toBe(1);
    expect(label()).toBe("Pause");
    click("ytloop-play");
    act(() => {
      video.dispatchEvent(new Event("pause"));
    });
    expect(calls.pause).toBe(1);
    expect(label()).toBe("Play");
  });

  it("switches the speed mode and shows only its fields", () => {
    click("ytloop-mode-ramp");
    expect(playerState().settings.speedEnabled).toBe(true);
    expect(node("ytloop-speed-fields").hidden).toBe(false);
    expect(node("ytloop-const-fields").hidden).toBe(true);
    click("ytloop-mode-fixed");
    expect(playerState().settings.constEnabled).toBe(true);
    expect(node("ytloop-const-fields").hidden).toBe(false);
  });

  it("commits a typed time when the field is left, written back in full", () => {
    const start = field("ytloop-start");
    act(() => {
      start.focus();
      start.value = "0:15";
      fireEvent.keyDown(start, { key: "Enter" });
    });
    expect(playerState().settings.start).toBe(15);
    expect(start.value).toBe("0:15.00");
  });

  it("writes a typed value back in full even when it changes nothing", () => {
    const speed = field("ytloop-tail");
    const before = playerState().global.tail;
    act(() => {
      speed.focus();
      speed.value = `${String(before)}.0`;
      speed.blur();
    });
    expect(playerState().global.tail).toBe(before);
    expect(speed.value).toBe(String(before));
  });

  it("scrubs a time with the mouse and keeps the player controls in view meanwhile", () => {
    HTMLElement.prototype.setPointerCapture = () => undefined;
    HTMLElement.prototype.releasePointerCapture = () => undefined;
    HTMLElement.prototype.hasPointerCapture = () => false;
    const start = field("ytloop-start");
    const revealed = (): boolean | undefined =>
      document.getElementById("movie_player")?.classList.contains("ytloop-reveal-controls");
    const pointer = (type: string, clientY: number): void => {
      act(() => {
        start.dispatchEvent(new PointerEvent(type, { button: 0, clientY, pointerId: 1 }));
      });
    };
    pointer("pointerdown", 100);
    pointer("pointermove", 100 - SCRUB_PIXELS_PER_STEP * 4);
    expect(playerState().settings.start).toBeCloseTo(TIME_SCRUB_STEP * 4);
    expect(revealed()).toBe(true);
    pointer("pointerup", 100 - SCRUB_PIXELS_PER_STEP * 4);
    expect(revealed()).toBe(false);
  });

  it("leaves a field alone while it is being typed into", () => {
    const start = field("ytloop-start");
    act(() => {
      start.focus();
      start.value = "0:1";
      updateSettings({ start: START });
    });
    expect(start.value).toBe("0:1");
  });

  it("keeps undo and redo in the header, following the fragment history", () => {
    act(() => {
      updateSettings({
        fragments: normalizeFragments([
          { id: "a", start: 10, end: 20 },
          { id: "b", start: 30, end: 40 },
        ]),
      });
    });
    const undo = node(UNDO_ID) as HTMLButtonElement;
    const redo = node(REDO_ID) as HTMLButtonElement;
    expect(panel.querySelector(".ytloop-head #ytloop-undo")).toBe(undo);
    expect([undo.disabled, redo.disabled, undo.title, redo.title]).toEqual([
      true,
      true,
      "Undo",
      "Redo",
    ]);
    act(() => {
      removeFragment("a");
    });
    expect(undo.disabled).toBe(false);
    click(UNDO_ID);
    expect(playerState().settings.fragments.map((f) => f.id)).toEqual(["a", "b"]);
    expect([undo.disabled, redo.disabled]).toEqual([true, false]);
    click(REDO_ID);
    expect(playerState().settings.fragments.map((f) => f.id)).toEqual(["b"]);
  });

  it("puts the selection dock below the fragment list so the rows never move", () => {
    expect(node("ytloop-frag-list").nextElementSibling?.id).toBe("ytloop-frag-dock");
  });

  it("hides with its close button", () => {
    showPanel(true);
    click("ytloop-close");
    expect(panelNode().hidden).toBe(true);
  });

  it("flashes when the player button shows it, and not when it opens by itself", () => {
    act(() => {
      autoOpenPanel(VIDEO_ID, true);
    });
    expect(panel.classList.contains("ytloop-flash")).toBe(false);
    act(() => {
      togglePanel();
      togglePanel();
    });
    expect(panel.classList.contains("ytloop-flash")).toBe(true);
    act(() => {
      vi.advanceTimersByTime(PANEL_FLASH_MS);
    });
    expect(panel.classList.contains("ytloop-flash")).toBe(false);
  });

  it("glows while the ramp holds its target", () => {
    act(() => {
      updateSettings({ ...RAMP, enabled: true, speedEnabled: true });
      setPlayerState({ currentSpeed: RAMP.speedTarget });
    });
    expect(panel.classList.contains("is-maxed")).toBe(true);
    act(() => {
      setPlayerState({ currentSpeed: RAMP.speedStart });
    });
    expect(panel.classList.contains("is-maxed")).toBe(false);
  });

  it("shows the live tempo beside Ramp only while a ramp plays", () => {
    const rampLabel = () => node("ytloop-mode-ramp").closest("label") as HTMLElement;
    const live = () => rampLabel().querySelector(".ytloop-ramp-live")?.textContent ?? null;
    act(() => {
      updateSettings({ ...RAMP, enabled: true, speedEnabled: true });
      setPlayerState({ playing: true, currentSpeed: RAMP.speedStart });
    });
    expect(live()).toBe(RAMP.speedStart.toFixed(2));
    act(() => {
      setPlayerState({ currentSpeed: RAMP.speedTarget });
    });
    expect(live()).toBe(RAMP.speedTarget.toFixed(2));
    act(() => {
      setPlayerState({ playing: false });
    });
    expect(live()).toBeNull();
    act(() => {
      setPlayerState({ playing: true });
      updateSettings({ constEnabled: true, speedEnabled: false });
    });
    expect(live()).toBeNull();
  });

  it("follows the language, the fragment list included", () => {
    const close = node("ytloop-close").title;
    const empty = panel.querySelector(".ytloop-fragment-list")?.textContent;
    act(() => {
      setLanguage("pl");
    });
    expect(panel.lang).toBe("pl");
    expect(node("ytloop-close").title).not.toBe(close);
    expect(panel.querySelector(".ytloop-fragment-list")?.textContent).not.toBe(empty);
  });

  describe("position", () => {
    beforeEach(() => {
      sizePanel(panel);
      act(() => {
        setPlayerState({ global: defaultGlobalSettings() });
      });
    });

    it("moves by the drag delta from the header and remembers the spot", () => {
      showPanel(true);
      fireEvent.mouseDown(node("ytloop-drag"), { clientX: 120, clientY: 40 });
      fireEvent.mouseMove(window, { clientX: 220, clientY: 100 });
      fireEvent.mouseUp(window);
      fireEvent.mouseMove(window, { clientX: 500, clientY: 500 });
      expect(panel.style.left).toBe("100px");
      expect(panel.style.top).toBe("60px");
      expect(playerState().global.panelX).toBeCloseTo(100 / (VIEWPORT_WIDTH - PANEL_WIDTH));
    });

    it("does not start a drag on a button in the header", () => {
      showPanel(true);
      fireEvent.mouseDown(node("ytloop-close"), { clientX: 120, clientY: 40 });
      fireEvent.mouseMove(window, { clientX: 220, clientY: 100 });
      expect(panel.style.left).toBe("");
    });

    it("stops following the mouse once the panel goes away", () => {
      showPanel(true);
      fireEvent.mouseDown(node("ytloop-drag"), { clientX: 120, clientY: 40 });
      removePanel();
      fireEvent.mouseMove(window, { clientX: 220, clientY: 100 });
      expect(playerState().global.panelX).toBeNull();
    });

    it("takes the remembered spot when shown and keeps it inside a smaller window", () => {
      act(() => {
        setPlayerState({
          global: { ...defaultGlobalSettings(), panelX: FAR_CORNER, panelY: FAR_CORNER },
        });
      });
      showPanel(true);
      expect(panel.style.left).toBe(`${VIEWPORT_WIDTH - PANEL_WIDTH}px`);
      resize(PANEL_WIDTH + 100, PANEL_HEIGHT + 50);
      fireEvent(window, new Event("resize"));
      expect(panel.style.left).toBe("100px");
      expect(panel.style.top).toBe("50px");
    });
  });
});
