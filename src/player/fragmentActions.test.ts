// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  defaultVideoSettings,
  emptyHistory,
  type Fragment,
  HISTORY_LIMIT,
  normalizeFragments,
  type SavedEntry,
} from "../core";
import { SAVED_LIST_KEY } from "../storage";
import { selectedGroup, selectGroup } from "../store";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { mergeFragments, removeFragment, saveCurrent, setFragmentComment } from "./fragmentActions";
import { canRedoMarks, canUndoMarks, redoMarks, undoMarks } from "./marks";
import { playerState, setPlayerState, updateSettings } from "./store";
import { loadForVideo } from "./videoLoading";

const VIDEO_ID = "video";
const OTHER_VIDEO_ID = "another";
const OVER_LIMIT = HISTORY_LIMIT + 5;

const FIRST = { id: "a", start: 10, end: 20, comment: "intro" };
const SECOND = { id: "b", start: 30, end: 40, comment: "" };
const NEW_RANGE = { start: 50, end: 60 };

const ids = (): string[] => playerState().settings.fragments.map((f) => f.id);

const seed = (fragments: Partial<Fragment>[]): void => {
  setPlayerState({
    settings: { ...defaultVideoSettings(), fragments: normalizeFragments(fragments) },
  });
};

describe("fragment actions", () => {
  beforeEach(() => {
    installChromeMock();
    setPlayerState({ videoId: VIDEO_ID, markHistory: emptyHistory() });
    seed([FIRST, SECOND]);
  });

  afterEach(async () => {
    await flushAsync();
    setPlayerState({ videoId: null });
    uninstallChromeMock();
  });

  it("removes a fragment and brings it back on undo", () => {
    removeFragment(FIRST.id);
    expect(ids()).toEqual([SECOND.id]);
    undoMarks();
    expect(ids()).toEqual([FIRST.id, SECOND.id]);
  });

  it("removes it again on redo", () => {
    removeFragment(FIRST.id);
    undoMarks();
    redoMarks();
    expect(ids()).toEqual([SECOND.id]);
  });

  it("restores the old note after a note change is undone", () => {
    setFragmentComment(FIRST.id, "verse");
    expect(playerState().settings.fragments[0]?.comment).toBe("verse");
    undoMarks();
    expect(playerState().settings.fragments[0]?.comment).toBe(FIRST.comment);
  });

  it("records nothing when the note stays the same", () => {
    setFragmentComment(FIRST.id, FIRST.comment);
    expect(canUndoMarks()).toBe(false);
  });

  it("records nothing when the fragment to remove does not exist", () => {
    removeFragment("missing");
    expect(canUndoMarks()).toBe(false);
  });

  it("merges fragments into one and undoes the merge", () => {
    mergeFragments([FIRST.id, SECOND.id]);
    expect(playerState().settings.fragments).toHaveLength(1);
    expect(playerState().settings.fragments[0]).toMatchObject({
      start: FIRST.start,
      end: SECOND.end,
      comment: "",
    });
    undoMarks();
    expect(ids()).toEqual([FIRST.id, SECOND.id]);
    expect(playerState().settings.fragments[0]?.comment).toBe(FIRST.comment);
  });

  it("records nothing for a merge of fewer than two fragments", () => {
    mergeFragments([FIRST.id]);
    expect(canUndoMarks()).toBe(false);
  });

  it("saves the marked range as a fragment and undoes that", () => {
    updateSettings({ start: NEW_RANGE.start });
    updateSettings({ end: NEW_RANGE.end });
    saveCurrent();
    expect(playerState().settings.fragments).toHaveLength(3);
    undoMarks();
    expect(playerState().settings.fragments).toHaveLength(2);
  });

  it("saves the video without a fragment when no range is marked", async () => {
    const mock = installChromeMock();
    saveCurrent();
    await flushAsync();
    expect(mock.store[SAVED_LIST_KEY]).toEqual([expect.objectContaining({ videoId: VIDEO_ID })]);
  });

  it("records nothing when the marked range is already saved", () => {
    updateSettings({ start: FIRST.start });
    updateSettings({ end: FIRST.end });
    saveCurrent();
    expect(playerState().settings.fragments).toHaveLength(2);
    expect(canUndoMarks()).toBe(false);
  });

  it("loops the newly saved fragment alone, ending a looped group", () => {
    updateSettings({ start: FIRST.start, end: SECOND.end, enabled: false });
    selectGroup({ anchorId: FIRST.id, targetId: SECOND.id });
    saveCurrent();
    expect(selectedGroup()).toBeNull();
    expect(playerState().settings).toMatchObject({
      start: FIRST.start,
      end: SECOND.end,
      enabled: true,
    });
    expect(ids()).toHaveLength(3);
  });

  it("offers a redo only after an undo", () => {
    removeFragment(FIRST.id);
    expect(canRedoMarks()).toBe(false);
    undoMarks();
    expect(canRedoMarks()).toBe(true);
  });

  it("drops the redo branch when something new is done after an undo", () => {
    removeFragment(FIRST.id);
    undoMarks();
    setFragmentComment(SECOND.id, "new");
    expect(canRedoMarks()).toBe(false);
  });

  it("does nothing when asked to undo or redo with an empty history", () => {
    undoMarks();
    redoMarks();
    expect(ids()).toEqual([FIRST.id, SECOND.id]);
  });

  it("can undo no more than the history limit", () => {
    for (let n = 0; n < OVER_LIMIT; n += 1) setFragmentComment(FIRST.id, `note ${n}`);
    let undone = 0;
    while (canUndoMarks()) {
      undoMarks();
      undone += 1;
    }
    expect(undone).toBe(HISTORY_LIMIT);
  });

  it("starts every video with an empty history", async () => {
    removeFragment(FIRST.id);
    expect(canUndoMarks()).toBe(true);
    await loadForVideo(OTHER_VIDEO_ID);
    expect(canUndoMarks()).toBe(false);
    expect(canRedoMarks()).toBe(false);
  });
});

const HEADING = "A song";

describe("a video saved by its first fragment", () => {
  let chromeMock: ChromeMock;

  beforeEach(() => {
    chromeMock = installChromeMock();
    setPlayerState({ videoId: VIDEO_ID, markHistory: emptyHistory() });
    seed([]);
    updateSettings({ start: NEW_RANGE.start });
    updateSettings({ end: NEW_RANGE.end });
  });

  afterEach(async () => {
    await flushAsync();
    setPlayerState({ videoId: null });
    document.body.replaceChildren();
    document.title = "";
    uninstallChromeMock();
  });

  const savedTitle = async (): Promise<string | undefined> => {
    saveCurrent();
    await flushAsync();
    const list = chromeMock.store[SAVED_LIST_KEY] as SavedEntry[] | undefined;
    return list?.[0]?.title;
  };

  it("takes its title from the page heading", async () => {
    document.body.innerHTML = `<h1 class="ytd-watch-metadata">${HEADING}</h1>`;
    expect(await savedTitle()).toBe(HEADING);
  });

  it("falls back to the video id when the page has no title", async () => {
    expect(await savedTitle()).toBe(VIDEO_ID);
  });
});
