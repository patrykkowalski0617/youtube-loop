import { describe, expect, it } from "vitest";

import {
  GLOBAL_SETTINGS_KEY,
  SAVED_LIST_KEY,
  SYNC_META_KEY,
  TAGS_KEY,
  videoEditedKey,
  videoIdFromEditedKey,
  videoIdFromRemovedKey,
  videoIdFromSettingsKey,
  videoIdFromStatsKey,
  videoRemovedKey,
  videoSettingsKey,
  videoStatsKey,
} from "./keys";

const ID = "dQw4w9WgXcQ";
const READERS = [
  videoIdFromSettingsKey,
  videoIdFromStatsKey,
  videoIdFromEditedKey,
  videoIdFromRemovedKey,
];
const WRITERS = [videoSettingsKey, videoStatsKey, videoEditedKey, videoRemovedKey];

describe("storage keys", () => {
  it("are read back only by the reader of their own kind", () => {
    WRITERS.forEach((write, kind) => {
      expect(READERS.map((read) => read(write(ID)))).toEqual(
        READERS.map((_, reader) => (reader === kind ? ID : null)),
      );
    });
  });

  it("do not take the shared keys or a stranger's key for a video", () => {
    for (const key of [GLOBAL_SETTINGS_KEY, SAVED_LIST_KEY, TAGS_KEY, SYNC_META_KEY, `other:${ID}`])
      expect(READERS.map((read) => read(key))).toEqual([null, null, null, null]);
  });
});
