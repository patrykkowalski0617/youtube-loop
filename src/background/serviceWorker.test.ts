import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { normalizeVideoSettings } from "../core";
import { purgeVideoRecord, saveVideoSettings } from "../storage";
import { SYNC_MESSAGE, type SyncState } from "../sync";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

const cloud = await vi.hoisted(async () => (await import("../testing/fakeCloud")).fakeCloud());
vi.mock("../sync/config", () => ({ isSyncConfigured: true, firebaseConfig: {} }));
vi.mock("../sync/firebase", () => cloud.firebase);
const google = vi.hoisted(() => ({ requestGoogleIdToken: vi.fn() }));
vi.mock("../sync/googleAuth", () => google);
vi.mock("../sync/firestoreVideos", () => cloud.firestoreVideos);

const DEBOUNCE_MS = 1600;

const edit = (id: string, start: number) =>
  saveVideoSettings(id, normalizeVideoSettings({ start, end: start + 1 }));

const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms);

let mock: ChromeMock;

const stateNow = (): SyncState => {
  let state: unknown = null;
  mock.emit({ type: SYNC_MESSAGE.getState }, (answer) => {
    state = answer;
  });
  return state as SyncState;
};

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  mock = installChromeMock();
  cloud.reset();
  await import("./serviceWorker");
  cloud.signIn("user");
  await pass(1);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  uninstallChromeMock();
});

describe("signing in and out", () => {
  const ask = async (type: string): Promise<unknown> => {
    const answer = vi.fn();
    mock.emit({ type }, answer);
    await pass(1);
    return answer.mock.calls[0]?.[0];
  };

  it("follows the account", async () => {
    expect(stateNow()).toMatchObject({ status: "signed-in", account: { uid: "user" } });
    cloud.signIn(null);
    expect(stateNow()).toMatchObject({ status: "signed-out", account: null });
    await edit("a", 1);
    await pass(DEBOUNCE_MS);
    expect(cloud.pushed).toEqual([]);
  });

  it("answers once Google has answered", async () => {
    google.requestGoogleIdToken.mockResolvedValue("token");
    expect(await ask(SYNC_MESSAGE.signIn)).toMatchObject({ lastError: null });
    expect(await ask(SYNC_MESSAGE.signOut)).toBeDefined();
  });

  it("says why signing in failed", async () => {
    google.requestGoogleIdToken.mockRejectedValue(new Error("cancelled"));
    expect(await ask(SYNC_MESSAGE.signIn)).toMatchObject({ lastError: "cancelled" });
  });

  it("does not answer a message that is not its own", async () => {
    expect(await ask("other")).toBeUndefined();
  });
});

describe("service worker", () => {
  it("sends an edit once the changes stop", async () => {
    await edit("a", 1);
    await pass(1);
    await edit("a", 2);
    expect(cloud.pushed).toEqual([]);
    await pass(DEBOUNCE_MS);
    expect(cloud.pushed).toEqual(["a"]);
    expect(cloud.videos).toHaveProperty("a.settings.start", 2);
  });

  it("sends an edit made while another push is running", async () => {
    await edit("a", 1);
    const release = cloud.hold();
    await pass(DEBOUNCE_MS);
    await edit("b", 1);
    await pass(DEBOUNCE_MS);
    release();
    await pass(DEBOUNCE_MS);
    expect(cloud.pushed).toEqual(["a", "b"]);
  });

  it("deletes the cloud copy of a video removed while a push is running", async () => {
    await edit("a", 1);
    await edit("b", 1);
    await pass(DEBOUNCE_MS);
    await edit("a", 2);
    const release = cloud.hold();
    await pass(DEBOUNCE_MS);
    await purgeVideoRecord("b");
    release();
    await pass(DEBOUNCE_MS);
    expect(Object.keys(cloud.videos)).toEqual(["a"]);
  });

  it("does not send back what it has just pulled", async () => {
    cloud.videos = {
      a: { settings: {}, stats: {}, title: "Song", savedAt: 1, updatedAt: Date.now() },
    };
    cloud.signIn("user");
    await pass(DEBOUNCE_MS);
    expect(mock.store).toHaveProperty(["ytloop:a"]);
    expect(cloud.pushed).toEqual([]);
  });

  it("reports a failed push and clears the error after the next good one", async () => {
    cloud.failure = new Error("offline");
    await edit("a", 1);
    await pass(DEBOUNCE_MS);
    expect(stateNow().lastError).toBe("offline");
    cloud.failure = null;
    await edit("a", 2);
    await pass(DEBOUNCE_MS);
    expect(stateNow().lastError).toBeNull();
  });
});
