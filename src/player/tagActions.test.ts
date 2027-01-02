import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultVideoSettings, type SavedEntry } from "../core";
import { SAVED_LIST_KEY, TAGS_KEY } from "../storage";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { playerState, setPlayerState } from "./store";
import { addTagTo, removeTagFrom, renameTag } from "./tagActions";

const VIDEO_ID = "video";
const FRAGMENT = { id: "f1", start: 1, end: 2, comment: "" };
const NOTED = { id: "f2", start: 12.5, end: 18, comment: "bend" };
const NEW_TAG = "  Blues  ";
const CLEAN_TAG = "Blues";
const RENAMED_TAG = "Soul";

const savedEntry = (videoId: string): SavedEntry => ({
  ...defaultVideoSettings(),
  videoId,
  title: "A song",
  savedAt: 1,
  fragments: [FRAGMENT, NOTED],
});

describe("tags", () => {
  let mock: ChromeMock;

  beforeEach(() => {
    mock = installChromeMock({
      [SAVED_LIST_KEY]: [{ ...savedEntry(VIDEO_ID), tags: [] }],
    });
    setPlayerState({ videoId: VIDEO_ID, settings: defaultVideoSettings(), tags: [] });
  });

  afterEach(() => {
    setPlayerState({ videoId: null, tags: [] });
    uninstallChromeMock();
  });

  it("adds a trimmed tag to the registry and to the open video", async () => {
    await addTagTo(VIDEO_ID, [], NEW_TAG);
    expect(playerState().tags.map((tag) => tag.name)).toEqual([CLEAN_TAG]);
    expect(playerState().settings.tags).toEqual([CLEAN_TAG]);
    expect(mock.store[TAGS_KEY]).toEqual(playerState().tags);
  });

  it("ignores an empty tag", async () => {
    await addTagTo(VIDEO_ID, [], "   ");
    expect(playerState().tags).toEqual([]);
  });

  it("renames a tag in the registry and on the open video", async () => {
    await addTagTo(VIDEO_ID, [], CLEAN_TAG);
    await renameTag(CLEAN_TAG, RENAMED_TAG);
    expect(playerState().tags.map((tag) => tag.name)).toEqual([RENAMED_TAG]);
    expect(playerState().settings.tags).toEqual([RENAMED_TAG]);
  });

  it("drops a tag from the registry once no video uses it", async () => {
    await addTagTo(VIDEO_ID, [], CLEAN_TAG);
    await removeTagFrom(VIDEO_ID, [CLEAN_TAG], CLEAN_TAG);
    expect(playerState().settings.tags).toEqual([]);
    expect(playerState().tags).toEqual([]);
  });
});
