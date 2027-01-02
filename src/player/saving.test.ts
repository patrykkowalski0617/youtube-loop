import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultVideoSettings } from "../core";
import { videoSettingsKey } from "../storage";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { setTail } from "./globalActions";
import { persistSettings, watchSaves } from "./saving";
import { playerState, setPlayerState } from "./store";

const VIDEO_ID = "video";

let mock: ChromeMock;

beforeEach(() => {
  mock = installChromeMock();
});

afterEach(uninstallChromeMock);

describe("watchSaves", () => {
  it("knows that the last change was not saved, until one is", async () => {
    watchSaves();
    mock.failures.set = "full";
    setTail(1);
    await flushAsync();
    expect(playerState().saveFailed).toBe(true);
    mock.failures = {};
    setTail(2);
    await flushAsync();
    expect(playerState().saveFailed).toBe(false);
  });
});

describe("persistSettings", () => {
  beforeEach(() => {
    setPlayerState({ settings: { ...defaultVideoSettings(), start: 12 } });
  });

  afterEach(() => {
    setPlayerState({ videoId: null, settings: defaultVideoSettings() });
  });

  it("keeps the settings of the open video", async () => {
    setPlayerState({ videoId: VIDEO_ID });
    persistSettings();
    await flushAsync();
    expect(mock.store[videoSettingsKey(VIDEO_ID)]).toMatchObject({ start: 12 });
  });

  it("keeps nothing for a page without a video", async () => {
    setPlayerState({ videoId: null });
    persistSettings();
    await flushAsync();
    expect(Object.keys(mock.store)).toEqual([]);
  });
});
