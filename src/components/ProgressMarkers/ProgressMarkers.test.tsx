// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { StrictMode } from "react";

import { act, cleanup, render } from "@testing-library/react";

import { defaultVideoSettings } from "@/core";
import { setPlayerState, updateSettings } from "@/player";
import { notePageChanged } from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { normalizedTree } from "@/testing/domTree";

import { ProgressMarkers } from "./ProgressMarkers";

const DURATION = 200;
const START = 50;
const END = 150;
const WATCH_URL = "/watch?v=video";
const HOME_URL = "/";
const PLAYER_MARKUP =
  '<div id="movie_player"><div class="ytp-progress-bar"></div><div class="ytp-right-controls"></div></div>';

const golden = (name: string): string => `../../testing/golden/${name}.tree`;

const player = (): HTMLElement => {
  const node = document.getElementById("movie_player");
  if (!node) throw new Error("no player");
  return node;
};

const layer = (): HTMLElement | null => document.getElementById("ytloop-markers");

const part = (cls: string): HTMLElement => {
  const node = document.querySelector<HTMLElement>(`#ytloop-markers .${cls}`);
  if (!node) throw new Error(`no ${cls}`);
  return node;
};

function renderMarkers(): void {
  render(
    <StrictMode>
      <ProgressMarkers />
    </StrictMode>,
  );
}

function goTo(url: string): void {
  act(() => {
    window.history.pushState({}, "", url);
    notePageChanged();
  });
}

describe("ProgressMarkers", () => {
  beforeEach(() => {
    installChromeMock();
    window.history.pushState({}, "", WATCH_URL);
    document.body.innerHTML = PLAYER_MARKUP;
    setPlayerState({
      duration: DURATION,
      settings: { ...defaultVideoSettings(), enabled: true, start: START, end: END },
    });
  });

  afterEach(() => {
    cleanup();
    setPlayerState({ duration: null });
    window.history.pushState({}, "", HOME_URL);
    uninstallChromeMock();
  });

  it("matches the old markers around the loop range", async () => {
    renderMarkers();
    await expect(normalizedTree(player())).toMatchFileSnapshot(golden("progressMarkers"));
  });

  it("renders one layer in StrictMode", () => {
    renderMarkers();
    expect(document.querySelectorAll("#ytloop-markers")).toHaveLength(1);
  });

  it("hides the layer when the loop is off", () => {
    renderMarkers();
    act(() => {
      updateSettings({ enabled: false });
    });
    expect(layer()?.style.display).toBe("none");
  });

  it("hides the end and the range while only the start is set", () => {
    renderMarkers();
    act(() => {
      updateSettings({ end: null });
    });
    expect(part("ytloop-marker-start").style.display).toBe("block");
    expect(part("ytloop-marker-end").style.display).toBe("none");
    expect(part("ytloop-range").style.display).toBe("none");
  });

  it("hides the markers until the duration is known", () => {
    setPlayerState({ duration: null });
    renderMarkers();
    expect(part("ytloop-marker-start").style.display).toBe("none");
    act(() => {
      setPlayerState({ duration: DURATION });
    });
    expect(part("ytloop-marker-start").style.left).toBe("25%");
  });

  it("comes back when YouTube rebuilds the progress bar", () => {
    renderMarkers();
    act(() => {
      document.body.innerHTML = PLAYER_MARKUP;
      notePageChanged();
    });
    expect(layer()).not.toBeNull();
  });

  it("leaves the page when the viewer leaves the watch page", () => {
    renderMarkers();
    goTo(HOME_URL);
    expect(layer()).toBeNull();
    goTo(WATCH_URL);
    expect(layer()).not.toBeNull();
  });
});
