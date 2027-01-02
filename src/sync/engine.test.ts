import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { loadAllVideos, loadRemovedIds, purgeVideoRecord } from "../storage";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { pushVideos, runFullSync } from "./engine";

const cloud = await vi.hoisted(async () => (await import("../testing/fakeCloud")).fakeCloud());
vi.mock("./firebase", () => cloud.firebase);
vi.mock("./firestoreVideos", () => cloud.firestoreVideos);

const EARLY = 100;
const LATE = 200;
const SETTLE_MS = 10;

const settle = () =>
  new Promise((resolve) => {
    setTimeout(resolve, SETTLE_MS);
  });

const localVideo = (id: string, start: number, editedAt: number) => ({
  [`ytloop:${id}`]: { start, end: start + 1 },
  [`ytloop:edited:${id}`]: editedAt,
});

const remoteVideo = (start: number, updatedAt: number, savedAt: number | null = null) => ({
  settings: { start, end: start + 1 },
  stats: {},
  title: "Song",
  savedAt,
  updatedAt,
});

const localStart = async (id: string): Promise<number | null | undefined> =>
  (await loadAllVideos()).find((v) => v.videoId === id)?.settings.start;

async function removeDuring(run: () => Promise<unknown>, videoId: string): Promise<void> {
  const release = cloud.hold();
  const running = run();
  await settle();
  await purgeVideoRecord(videoId);
  release();
  await running;
}

let mock: ChromeMock;

beforeEach(() => {
  mock = installChromeMock();
  cloud.reset();
  cloud.signIn("user");
});

afterEach(uninstallChromeMock);

describe("runFullSync", () => {
  it("does nothing without an account", async () => {
    cloud.signIn(null);
    expect(await runFullSync()).toBeNull();
  });

  it("sends up what only this device has", async () => {
    Object.assign(mock.store, localVideo("a", 1, EARLY));
    await runFullSync();
    expect(cloud.videos).toHaveProperty("a.settings.start", 1);
  });

  it("takes the newer copy of a video, whichever side has it", async () => {
    Object.assign(mock.store, localVideo("a", 1, EARLY), localVideo("b", 1, LATE));
    cloud.videos = { a: remoteVideo(5, LATE), b: remoteVideo(5, EARLY) };
    await runFullSync();
    expect(await localStart("a")).toBe(5);
    expect(cloud.videos).toHaveProperty("b.settings.start", 1);
    expect(cloud.pushed).toEqual(["b"]);
  });

  it("adds a pulled saved video to the list", async () => {
    cloud.videos = { a: remoteVideo(5, LATE, EARLY) };
    await runFullSync();
    expect(mock.store["ytloop:saved"]).toMatchObject([{ videoId: "a", title: "Song" }]);
  });

  it("deletes a removed video from the cloud and then forgets the removal", async () => {
    Object.assign(mock.store, localVideo("a", 1, EARLY));
    cloud.videos = { a: remoteVideo(1, EARLY) };
    await purgeVideoRecord("a");
    await runFullSync();
    expect(cloud.videos).toEqual({});
    expect(await loadRemovedIds()).toEqual([]);
    expect(await loadAllVideos()).toEqual([]);
  });

  it("honours removals recorded in the old format", async () => {
    mock.store["ytloop:sync"] = { videos: {}, removed: ["a"], lastSyncedAt: null };
    cloud.videos = { a: remoteVideo(1, EARLY) };
    await runFullSync();
    expect(cloud.videos).toEqual({});
    expect(await loadRemovedIds()).toEqual([]);
  });

  it("keeps a removal made while it runs", async () => {
    Object.assign(mock.store, localVideo("a", 1, EARLY), localVideo("b", 1, EARLY));
    await removeDuring(runFullSync, "b");
    expect(await loadRemovedIds()).toEqual(["b"]);
  });

  it("does not bring back a video removed while its copy was being pulled", async () => {
    Object.assign(mock.store, localVideo("a", 1, EARLY));
    cloud.videos = { a: remoteVideo(5, LATE, EARLY) };
    await removeDuring(runFullSync, "a");
    expect(await loadAllVideos()).toEqual([]);
  });

  it("keeps the removals when the cloud cannot be reached", async () => {
    await purgeVideoRecord("a");
    cloud.failure = new Error("offline");
    await expect(runFullSync()).rejects.toThrow("offline");
    expect(await loadRemovedIds()).toEqual(["a"]);
  });
});

describe("pushVideos", () => {
  it("sends the named videos only", async () => {
    Object.assign(mock.store, localVideo("a", 1, EARLY), localVideo("b", 1, EARLY));
    await pushVideos(["a"]);
    expect(cloud.pushed).toEqual(["a"]);
  });

  it("deletes the cloud copy of a removed video and forgets the removal", async () => {
    cloud.videos = { a: remoteVideo(1, EARLY) };
    await purgeVideoRecord("a");
    await pushVideos(["a"]);
    expect(cloud.videos).toEqual({});
    expect(await loadRemovedIds()).toEqual([]);
  });

  it("keeps removals it was not asked about, in either format", async () => {
    mock.store["ytloop:sync"] = { videos: {}, removed: ["old"], lastSyncedAt: null };
    Object.assign(mock.store, localVideo("a", 1, EARLY));
    await pushVideos(["a"]);
    expect(await loadRemovedIds()).toEqual(["old"]);
  });

  it("keeps a removal made while it runs", async () => {
    Object.assign(mock.store, localVideo("a", 1, EARLY), localVideo("b", 1, EARLY));
    await removeDuring(() => pushVideos(["a"]), "b");
    expect(await loadRemovedIds()).toEqual(["b"]);
  });
});
