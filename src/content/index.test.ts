// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { type ChromeMock, installChromeMock } from "../testing/chromeMock";

vi.mock("../App", () => ({ mountApp: () => undefined }));

const STORAGE_DELAY_MS = 20;
const START_MS = 200;
const LOADED = { timeout: 5_000 };
const PLAYER = '<div id="movie_player"><video class="html5-main-video"></video></div>';

const wait = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

let mock: ChromeMock;
let globalReads: number;
let leaving: AbortController;

const stopListeningAfterTest = (target: EventTarget) => {
  const add = target.addEventListener.bind(target);
  vi.spyOn(target, "addEventListener").mockImplementation((type, listener) => {
    add(type, listener, { signal: leaving.signal });
  });
};

const open = async (videoId: string) => {
  history.replaceState(null, "", `/watch?v=${videoId}`);
  await import("./index");
};

const loaded = async (videoId: string, start: number) => {
  const { playerState } = await import("../player");
  await vi.waitFor(() => {
    expect(playerState()).toMatchObject({ videoId, settings: { start } });
  }, LOADED);
};

const changePage = async (times: number) => {
  for (let i = 0; i < times; i++) {
    document.body.append(document.createElement("i"));
    await wait(1);
  }
};

afterEach(() => {
  leaving.abort();
  vi.restoreAllMocks();
});

beforeEach(() => {
  leaving = new AbortController();
  stopListeningAfterTest(window);
  stopListeningAfterTest(document);
  vi.resetModules();
  mock = installChromeMock({ "ytloop:one": { start: 1, end: 2 }, "ytloop:two": { start: 3 } });
  mock.delayMs = STORAGE_DELAY_MS;
  globalReads = 0;
  const { local } = chrome.storage;
  const read = local.get.bind(local) as (keys: unknown, done: unknown) => void;
  Object.assign(local, {
    get: (keys: unknown, done: unknown) => {
      if (JSON.stringify(keys) === '["ytloop:settings"]') globalReads++;
      read(keys, done);
    },
  });
});

describe("start of the page", () => {
  it("sets up once however much the page changes meanwhile", async () => {
    document.body.innerHTML = PLAYER;
    await open("one");
    await changePage(5);
    await wait(START_MS);
    expect(globalReads).toBe(1);
  });

  it("finds the player when it appears during the set-up", async () => {
    document.body.innerHTML = "";
    await open("one");
    document.body.innerHTML = PLAYER;
    await loaded("one", 1);
    const { runtime } = await import("../player");
    expect(runtime.video).toBe(document.querySelector("video"));
  });

  it("loads the next video after a navigation, announced twice", async () => {
    document.body.innerHTML = PLAYER;
    await open("one");
    await loaded("one", 1);
    globalReads = 0;
    history.replaceState(null, "", "/watch?v=two");
    document.dispatchEvent(new Event("yt-navigate-finish", { bubbles: true }));
    await loaded("two", 3);
    await wait(START_MS);
    expect(globalReads).toBe(1);
  });
});
