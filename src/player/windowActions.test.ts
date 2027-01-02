// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings, defaultVideoSettings } from "../core";
import { GLOBAL_SETTINGS_KEY } from "../storage";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { playFakeVideo } from "../testing/fakeVideo";
import { flushAsync } from "../testing/flush";

import { NEUTRAL_SPEED, runtime } from "./runtime";
import { persistGlobal } from "./saving";
import { setPlayerState } from "./store";
import { moveWindow, setWindowMode } from "./windowActions";

let mock: ChromeMock;

beforeEach(() => {
  mock = installChromeMock();
  playFakeVideo({ paused: false, currentTime: 50 });
  runtime.appliedSpeed = null;
  runtime.externalSpeed = NEUTRAL_SPEED;
  setPlayerState({
    videoId: "video",
    docked: true,
    global: defaultGlobalSettings(),
    settings: defaultVideoSettings(),
  });
});

afterEach(async () => {
  await flushAsync();
  runtime.video = null;
  setPlayerState({ videoId: null, docked: false, settings: defaultVideoSettings() });
  uninstallChromeMock();
});

describe("windows", () => {
  it("store a window's place only once it is let go", async () => {
    setWindowMode("piano", "open");
    await flushAsync();
    moveWindow("piano", { x: 0.3, y: 0.4 });
    await flushAsync();
    const stored = ["windows", "piano", "spot"];
    expect(mock.store[GLOBAL_SETTINGS_KEY]).toHaveProperty(stored, null);
    persistGlobal();
    await flushAsync();
    expect(mock.store[GLOBAL_SETTINGS_KEY]).toHaveProperty(stored, { x: 0.3, y: 0.4 });
  });
});
