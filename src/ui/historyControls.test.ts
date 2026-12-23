// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { emptyHistory, normalizeFragments } from "../core";
import { loadForVideo, loadGlobal, removeFragment, store } from "../player";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { DRAWER_REDO_ID, DRAWER_UNDO_ID } from "./dom";
import { mountSideDrawer, unmountSideDrawer } from "./sideDrawer";

const VIDEO_ID = "video";
const FRAGMENTS = [
  { id: "a", start: 10, end: 20 },
  { id: "b", start: 30, end: 40 },
];

const undoButton = (): HTMLButtonElement | null =>
  document.getElementById(DRAWER_UNDO_ID) as HTMLButtonElement | null;
const redoButton = (): HTMLButtonElement | null =>
  document.getElementById(DRAWER_REDO_ID) as HTMLButtonElement | null;
const ids = (): string[] => store.settings.fragments.map((f) => f.id);

describe("undo and redo controls", () => {
  beforeEach(async () => {
    installChromeMock();
    document.body.innerHTML = "";
    await loadGlobal();
    await loadForVideo(VIDEO_ID);
    store.fragmentHistory = emptyHistory();
    store.settings.fragments = normalizeFragments(FRAGMENTS);
    mountSideDrawer();
  });

  afterEach(async () => {
    unmountSideDrawer();
    await flushAsync();
    uninstallChromeMock();
  });

  it("sits in the dock under the drawer handle", () => {
    const dock = document.getElementById("ytloop-drawer-dock");
    expect(dock?.children).toHaveLength(2);
    expect(dock?.children[1]?.id).toBe("ytloop-history");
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

  it("builds the controls once however often the drawer is mounted", () => {
    mountSideDrawer();
    expect(document.querySelectorAll("#ytloop-history")).toHaveLength(1);
  });
});
