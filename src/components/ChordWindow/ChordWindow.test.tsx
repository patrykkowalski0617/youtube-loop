// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, render, waitFor } from "@testing-library/react";

import { defaultVideoSettings, type FretPoint, patchWindows } from "@/core";
import {
  followPoints,
  forgetReachedPoint,
  playerState,
  setPlayerState,
  updateSettings,
} from "@/player";
import { mountWindows, resetWindows, setWindowsShown } from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";

import { ChordWindow } from "./ChordWindow";

import "./elements/ChordFace";

const TIME = 10;
const LOAD_TIMEOUT_MS = 20_000;
const TEST_TIMEOUT_MS = 40_000;

const DOMINANT: FretPoint = {
  id: "five",
  time: TIME,
  state: {
    musicKey: "C",
    baseChordKey: "BaseChord5",
    mode: "ionian",
    shape: null,
    range: null,
  },
};

const tonicAt = (time: number): FretPoint => ({
  id: `one${time}`,
  time,
  state: {
    musicKey: "C",
    baseChordKey: "BaseChord1",
    mode: "ionian",
    shape: null,
    range: null,
  },
});

const SONG = [tonicAt(0), DOMINANT, tonicAt(2 * TIME)];

let root: ShadowRoot;

const find = (selector: string): HTMLElement | null => root.querySelector<HTMLElement>(selector);
const litFunction = (): string | null => find("[aria-current]")?.textContent ?? null;

async function openWindow(): Promise<void> {
  const host = document.body.appendChild(document.createElement("div"));
  root = host.attachShadow({ mode: "open" });
  const container = root.appendChild(document.createElement("div"));
  updateSettings({ ...defaultVideoSettings(), points: SONG });
  const { global } = playerState();
  setPlayerState({
    global: { ...global, windows: patchWindows(global.windows, "chord", { mode: "open" }) },
  });
  mountWindows();
  setWindowsShown(true);
  followPoints(TIME);
  render(<ChordWindow />, { container });
  await waitFor(
    () => {
      expect(find("[data-dial-face]")).not.toBeNull();
    },
    { timeout: LOAD_TIMEOUT_MS },
  );
}

beforeEach(() => {
  installChromeMock();
  vi.stubGlobal(
    "matchMedia",
    () => Object.assign(new EventTarget(), { matches: false }) as unknown as MediaQueryList,
  );
  forgetReachedPoint();
});

afterEach(() => {
  cleanup();
  resetWindows();
  setPlayerState({ playing: false });
  uninstallChromeMock();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("ChordWindow", { timeout: TEST_TIMEOUT_MS }, () => {
  it("picks out the played function only while the video plays", async () => {
    await openWindow();
    expect(litFunction()).toBeNull();

    act(() => {
      setPlayerState({ playing: true });
    });
    expect(litFunction()).toBe("V");

    act(() => {
      setPlayerState({ playing: false });
    });
    expect(litFunction()).toBeNull();
  });

  it("minimizes with the button in its notch", async () => {
    await openWindow();
    act(() => {
      find(".ytloop-minimize")?.click();
    });
    expect(playerState().global.windows.chord.mode).toBe("minimized");
  });
});
