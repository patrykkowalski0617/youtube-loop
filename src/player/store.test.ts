import { afterEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings, defaultVideoSettings, type Fragment } from "../core";

import {
  atSpeedTarget,
  currentRamp,
  hasFragments,
  isCurrentRange,
  noteSavedChanged,
  playerState,
  setPlayerState,
  speedActive,
  updateGlobal,
  updateSettings,
} from "./store";

const VIDEO_ID = "video";
const START = 10;
const END = 20;
const TAIL = 3;
const RAMP = { speedStart: 0.5, speedTarget: 0.9, speedStep: 0.1 };
const FRAGMENT: Fragment = { id: "f", start: START, end: END, comment: "" };

afterEach(() => {
  setPlayerState({
    videoId: null,
    settings: defaultVideoSettings(),
    global: defaultGlobalSettings(),
  });
});

describe("player state updates", () => {
  it("patches the top level and keeps the other fields", () => {
    const { settings } = playerState();
    setPlayerState({ videoId: VIDEO_ID });
    expect(playerState().videoId).toBe(VIDEO_ID);
    expect(playerState().settings).toBe(settings);
  });

  it("replaces the settings with a new object instead of mutating them", () => {
    const before = playerState().settings;
    updateSettings({ start: START, end: END });
    const after = playerState().settings;
    expect(after).not.toBe(before);
    expect(before.start).toBeNull();
    expect(after).toMatchObject({ start: START, end: END, enabled: before.enabled });
  });

  it("replaces the global settings with a new object instead of mutating them", () => {
    const before = playerState().global;
    updateGlobal({ tail: TAIL });
    expect(playerState().global).not.toBe(before);
    expect(playerState().global.tail).toBe(TAIL);
    expect(before.tail).toBe(defaultGlobalSettings().tail);
  });
});

describe("saved list changes", () => {
  it("bumps the saved revision on every change", () => {
    const before = playerState().savedRevision;
    noteSavedChanged();
    noteSavedChanged();
    expect(playerState().savedRevision).toBe(before + 2);
  });
});

describe("derived reads", () => {
  it("treats fixed and ramp speed as active, plain playback as not", () => {
    expect(speedActive()).toBe(false);
    updateSettings({ constEnabled: true });
    expect(speedActive()).toBe(true);
    updateSettings({ constEnabled: false, speedEnabled: true });
    expect(speedActive()).toBe(true);
  });

  it("reports whether the video has fragments", () => {
    expect(hasFragments()).toBe(false);
    updateSettings({ fragments: [FRAGMENT] });
    expect(hasFragments()).toBe(true);
  });

  it("reads the ramp from the settings", () => {
    updateSettings(RAMP);
    expect(currentRamp()).toEqual({
      start: RAMP.speedStart,
      target: RAMP.speedTarget,
      step: RAMP.speedStep,
    });
  });

  it("matches the fragment whose range is the marked one", () => {
    expect(isCurrentRange(playerState().settings, FRAGMENT)).toBe(false);
    updateSettings({ start: START, end: END });
    expect(isCurrentRange(playerState().settings, FRAGMENT)).toBe(true);
    updateSettings({ end: END + 1 });
    expect(isCurrentRange(playerState().settings, FRAGMENT)).toBe(false);
  });
});

describe("speed target", () => {
  const atTarget = (patch: object, currentSpeed: number): boolean =>
    atSpeedTarget({
      ...playerState(),
      settings: { ...defaultVideoSettings(), ...RAMP, enabled: true, speedEnabled: true, ...patch },
      currentSpeed,
    });

  it("holds once the ramp has climbed to its target", () => {
    expect(atTarget({}, RAMP.speedTarget)).toBe(true);
    expect(atTarget({}, RAMP.speedStart)).toBe(false);
  });

  it("never holds while the loop or the ramp is off", () => {
    expect(atTarget({ enabled: false }, RAMP.speedTarget)).toBe(false);
    expect(atTarget({ speedEnabled: false }, RAMP.speedTarget)).toBe(false);
  });

  it("never holds for a ramp that starts at its target", () => {
    expect(atTarget({ speedStart: RAMP.speedTarget }, RAMP.speedTarget)).toBe(false);
  });
});
