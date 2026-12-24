// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { emptyHistory, normalizeFragments } from "../core";
import {
  loadForVideo,
  loadGlobal,
  playerState,
  removeFragment,
  setPlayerState,
  updateSettings,
} from "../player";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { REDO_ID, UNDO_ID } from "./dom";
import { mountPanel, unmountPanel } from "./panel";

const VIDEO_ID = "video";
const FRAGMENTS = [
  { id: "a", start: 10, end: 20 },
  { id: "b", start: 30, end: 40 },
];

const undoButton = (): HTMLButtonElement | null =>
  document.getElementById(UNDO_ID) as HTMLButtonElement | null;
const redoButton = (): HTMLButtonElement | null =>
  document.getElementById(REDO_ID) as HTMLButtonElement | null;
const ids = (): string[] => playerState().settings.fragments.map((f) => f.id);

describe("undo and redo controls", () => {
  beforeEach(async () => {
    installChromeMock();
    document.body.innerHTML = "";
    await loadGlobal();
    await loadForVideo(VIDEO_ID);
    setPlayerState({ fragmentHistory: emptyHistory() });
    updateSettings({ fragments: normalizeFragments(FRAGMENTS) });
    mountPanel();
  });

  afterEach(async () => {
    unmountPanel();
    await flushAsync();
    uninstallChromeMock();
  });

  it("starts with both buttons disabled and labelled", () => {
    expect(undoButton()?.disabled).toBe(true);
    expect(redoButton()?.disabled).toBe(true);
    expect(undoButton()?.title).toBe("Undo");
    expect(redoButton()?.title).toBe("Redo");
  });

  it("enables undo after a change and redo after an undo", () => {
    removeFragment("a");
    expect(undoButton()?.disabled).toBe(false);
    expect(redoButton()?.disabled).toBe(true);
    undoButton()?.click();
    expect(ids()).toEqual(["a", "b"]);
    expect(undoButton()?.disabled).toBe(true);
    expect(redoButton()?.disabled).toBe(false);
  });

  it("redoes what was undone", () => {
    removeFragment("a");
    undoButton()?.click();
    redoButton()?.click();
    expect(ids()).toEqual(["b"]);
  });

  it("disables both again when another video is opened", async () => {
    removeFragment("a");
    await loadForVideo("another");
    expect(undoButton()?.disabled).toBe(true);
  });
});
