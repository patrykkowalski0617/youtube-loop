import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { emptyStats, normalizeVideoSettings } from "../core";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { videoSettingsKey } from "./keys";
import {
  forgetRemovals,
  isVideoRemoved,
  loadAllVideos,
  loadRemovedIds,
  loadSyncMeta,
  purgeVideoRecord,
  saveSyncMeta,
  writeVideoRecord,
} from "./localMirror";
import { saveSavedList, saveVideoSettings } from "./repositories";

let mock: ChromeMock;

beforeEach(() => {
  mock = installChromeMock();
});

afterEach(uninstallChromeMock);

describe("local videos", () => {
  it("lists every video with settings and when it was edited", async () => {
    await saveVideoSettings("a", normalizeVideoSettings({ start: 3, end: 4 }));
    const [video, ...others] = await loadAllVideos();
    expect(others).toEqual([]);
    expect(video).toMatchObject({ videoId: "a", settings: { start: 3, end: 4 }, saved: null });
    expect(typeof video?.editedAt).toBe("number");
  });

  it("brings back a record with its place on the saved list", async () => {
    const settings = normalizeVideoSettings({ start: 1, end: 2 });
    const saved = { ...settings, videoId: "a", title: "Song", savedAt: 5 };
    await saveSavedList([saved]);
    await writeVideoRecord({ videoId: "a", settings, stats: emptyStats(), saved });
    expect(await loadAllVideos()).toMatchObject([{ videoId: "a", settings, saved }]);
  });

  it("starts from nothing known about earlier syncs, and remembers them", async () => {
    expect(await loadSyncMeta()).toEqual({ videos: {}, lastSyncedAt: null });
    const meta = { videos: { a: 7 }, lastSyncedAt: 9 };
    await saveSyncMeta(meta);
    expect(await loadSyncMeta()).toEqual(meta);
  });

  it("remembers a removal until it is told to forget it", async () => {
    await saveVideoSettings("a", normalizeVideoSettings(null));
    await purgeVideoRecord("a");
    expect(mock.store).not.toHaveProperty([videoSettingsKey("a")]);
    expect(await isVideoRemoved("a")).toBe(true);
    expect(await loadRemovedIds()).toEqual(["a"]);
    await forgetRemovals(["a"]);
    expect(await isVideoRemoved("a")).toBe(false);
  });
});
