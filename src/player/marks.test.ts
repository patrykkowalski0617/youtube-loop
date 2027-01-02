// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { emptyHistory } from "../core";
import { SAVED_LIST_KEY } from "../storage";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { canRedoMarks, canUndoMarks, commitMarks, redoMarks, undoMarks } from "./marks";
import { runtime } from "./runtime";
import { playerState, setPlayerState, updateSettings } from "./store";

const POINT = { id: "a", time: 1, state: null };
let mock: ChromeMock;

beforeEach(() => {
  mock = installChromeMock();
  setPlayerState({ videoId: "video", markHistory: emptyHistory(), rowStarts: [] });
  updateSettings({ points: [], fragments: [] });
});

afterEach(async () => {
  await flushAsync();
  setPlayerState({ videoId: null, markHistory: emptyHistory(), rowStarts: [] });
  uninstallChromeMock();
});

describe("marks", () => {
  it("remembers a change so it can be taken back and made again", () => {
    commitMarks({ points: [POINT], rowStarts: [4] }, false);
    expect([canUndoMarks(), canRedoMarks()]).toEqual([true, false]);
    undoMarks();
    expect(playerState().settings.points).toEqual([]);
    expect(playerState().rowStarts).toEqual([]);
    expect([canUndoMarks(), canRedoMarks()]).toEqual([false, true]);
    redoMarks();
    expect(playerState().settings.points).toEqual([POINT]);
    expect(playerState().rowStarts).toEqual([4]);
  });

  it("does not remember a change that changes nothing", () => {
    commitMarks({ points: playerState().settings.points }, false);
    undoMarks();
    expect(canUndoMarks()).toBe(false);
  });

  it("shows another point once the one in force has moved", () => {
    runtime.video = document.createElement("video");
    runtime.video.currentTime = 5;
    commitMarks({ points: [POINT, { ...POINT, id: "b", time: 4 }] }, false);
    expect(playerState().activePointId).toBe("b");
    commitMarks({ points: [POINT, { ...POINT, id: "b", time: 9 }] }, false);
    expect(playerState().activePointId).toBe("a");
    runtime.video = null;
  });

  it("adds the video to the saved list only when asked to", async () => {
    commitMarks({ points: [POINT] }, false);
    await flushAsync();
    expect(mock.store[SAVED_LIST_KEY] ?? []).toEqual([]);
    commitMarks({ points: [] }, true);
    await flushAsync();
    expect(mock.store[SAVED_LIST_KEY]).toMatchObject([{ videoId: "video" }]);
  });
});
