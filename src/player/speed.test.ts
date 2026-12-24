import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultVideoSettings } from "../core";

import { NEUTRAL_SPEED, runtime } from "./runtime";
import { adoptVideoSpeed, applySpeedMode, onRateChange, releaseSpeed } from "./speed";
import { setPlayerState, updateSettings } from "./store";

const YOUTUBE_SPEED = 2;
const LOOPER_SPEED = 0.5;

const fakeVideo = (rate: number): HTMLVideoElement => ({ playbackRate: rate }) as HTMLVideoElement;

describe("speed handover", () => {
  beforeEach(() => {
    setPlayerState({ settings: { ...defaultVideoSettings(), enabled: true, constEnabled: true } });
    updateSettings({ constSpeed: LOOPER_SPEED });
    setPlayerState({ currentSpeed: LOOPER_SPEED });
    runtime.externalSpeed = NEUTRAL_SPEED;
    runtime.appliedSpeed = null;
    runtime.video = fakeVideo(NEUTRAL_SPEED);
  });

  afterEach(() => {
    runtime.video = null;
  });

  it("gives the rate back to the one YouTube set once the loop is off", () => {
    runtime.video = fakeVideo(YOUTUBE_SPEED);
    onRateChange();
    applySpeedMode();
    expect(runtime.video.playbackRate).toBe(LOOPER_SPEED);

    updateSettings({ enabled: false });
    releaseSpeed();
    expect(runtime.video.playbackRate).toBe(YOUTUBE_SPEED);
  });

  it("does not mistake its own rate for one the viewer chose", () => {
    applySpeedMode();
    onRateChange();
    expect(runtime.externalSpeed).toBe(NEUTRAL_SPEED);
  });

  it("leaves the video alone while the loop is off", () => {
    updateSettings({ enabled: false });
    runtime.video = fakeVideo(YOUTUBE_SPEED);
    applySpeedMode();
    expect(runtime.video.playbackRate).toBe(YOUTUBE_SPEED);
  });

  it("forgets a remembered rate when new media loads at its own rate", () => {
    runtime.video = fakeVideo(YOUTUBE_SPEED);
    onRateChange();
    applySpeedMode();
    runtime.video = fakeVideo(NEUTRAL_SPEED);
    adoptVideoSpeed();
    expect(runtime.externalSpeed).toBe(NEUTRAL_SPEED);
  });

  it("keeps the loop rate when YouTube changes it mid-loop", () => {
    const video = fakeVideo(NEUTRAL_SPEED);
    runtime.video = video;
    applySpeedMode();
    video.playbackRate = YOUTUBE_SPEED;
    onRateChange();
    expect(video.playbackRate).toBe(LOOPER_SPEED);
    expect(runtime.externalSpeed).toBe(YOUTUBE_SPEED);
  });
});
