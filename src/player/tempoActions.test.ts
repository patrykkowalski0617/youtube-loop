import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  DEFAULT_CONST_SPEED,
  DEFAULT_SPEED_START,
  DEFAULT_SPEED_STEP,
  DEFAULT_SPEED_TARGET,
  defaultGlobalSettings,
  defaultVideoSettings,
  SPEED_MAX,
  SPEED_MIN,
} from "../core";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { NEUTRAL_SPEED, runtime } from "./runtime";
import { playerState, setPlayerState, updateSettings } from "./store";
import {
  setConstSpeed,
  setLoopReps,
  setSpeedMode,
  setSpeedStart,
  setSpeedStep,
  setSpeedTarget,
} from "./tempoActions";

const SETTER_VIDEO_ID = "setter-video";
const TOO_FAST = 9;
const TOO_SLOW = 0.01;
const MID_SPEED = 0.8;

describe("tempo", () => {
  beforeEach(() => {
    installChromeMock({});
    setPlayerState({
      videoId: SETTER_VIDEO_ID,
      settings: defaultVideoSettings(),
      global: defaultGlobalSettings(),
    });
    runtime.video = null;
  });

  afterEach(() => {
    setPlayerState({ videoId: null });
    runtime.video = null;
    uninstallChromeMock();
  });

  it("clamps speeds into the allowed range", () => {
    setConstSpeed(TOO_FAST);
    setSpeedStart(TOO_SLOW);
    setSpeedTarget(TOO_FAST);
    expect(playerState().settings.constSpeed).toBe(SPEED_MAX);
    expect(playerState().settings.speedStart).toBe(SPEED_MIN);
    expect(playerState().settings.speedTarget).toBe(SPEED_MAX);
  });

  it("falls back to the defaults for speeds that are not numbers", () => {
    setConstSpeed(Number.NaN);
    setSpeedStart(Number.NaN);
    setSpeedTarget(Number.NaN);
    setSpeedStep(Number.NaN);
    expect(playerState().settings.constSpeed).toBe(DEFAULT_CONST_SPEED);
    expect(playerState().settings.speedStart).toBe(DEFAULT_SPEED_START);
    expect(playerState().settings.speedTarget).toBe(DEFAULT_SPEED_TARGET);
    expect(playerState().settings.speedStep).toBe(DEFAULT_SPEED_STEP);
  });

  it("refuses a step that is not positive", () => {
    setSpeedStep(0);
    expect(playerState().settings.speedStep).toBe(DEFAULT_SPEED_STEP);
  });

  it("switches between the speed modes", () => {
    setSpeedMode("fixed");
    expect(playerState().settings).toMatchObject({ constEnabled: true, speedEnabled: false });
    setSpeedMode("ramp");
    expect(playerState().settings).toMatchObject({ constEnabled: false, speedEnabled: true });
    setSpeedMode("off");
    expect(playerState().settings).toMatchObject({ constEnabled: false, speedEnabled: false });
  });

  it("applies a new fixed speed to the video while the loop runs", () => {
    updateSettings({ enabled: true, constEnabled: true });
    runtime.video = { playbackRate: NEUTRAL_SPEED } as HTMLVideoElement;
    setConstSpeed(MID_SPEED);
    expect(runtime.video.playbackRate).toBe(MID_SPEED);
  });
});

describe("repetitions", () => {
  beforeEach(() => {
    setPlayerState({ docked: true, settings: defaultVideoSettings() });
  });

  it("keep the count from before a tempo ramp", () => {
    setLoopReps(5);
    setPlayerState({ repsLeft: 3 });
    setSpeedMode("ramp");
    expect(playerState().repsLeft).not.toBe(3);
    setSpeedMode("off");
    expect(playerState().repsLeft).toBe(3);
  });

  it("are never fewer than the ramp needs to reach its tempo", () => {
    updateSettings({ speedStart: 0.5, speedTarget: 1, speedStep: 0.1 });
    setSpeedMode("ramp");
    setLoopReps(1);
    expect(playerState().repsLeft).toBeGreaterThanOrEqual(5);
    setLoopReps(50);
    expect(playerState().repsLeft).toBe(50);
  });
});
