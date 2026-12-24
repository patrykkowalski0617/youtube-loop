// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings, defaultVideoSettings, emptyStats } from "../core";

import { resetPractice } from "./practice";
import { NEUTRAL_SPEED, runtime } from "./runtime";
import { playerState, setPlayerState } from "./store";
import { attachVideo, isVideoPlaying } from "./video";

const LOOP_START = 12;
const LOOP_END = 20;
const VIEWER_SPEED = 1.5;
const OWN_SPEED = 0.5;
const PLAYER_MARKUP =
  '<div id="movie_player"><div class="ytp-progress-bar"></div><video class="html5-main-video"></video></div>';

const videoElement = (): HTMLVideoElement => {
  const video = document.querySelector("video");
  if (!video) throw new Error("no video");
  return video;
};

const setDuration = (seconds: number): void => {
  Object.defineProperty(videoElement(), "duration", { value: seconds, configurable: true });
};

const fire = (type: string): void => {
  videoElement().dispatchEvent(new Event(type));
};

beforeEach(() => {
  document.body.innerHTML = PLAYER_MARKUP;
  runtime.video = null;
  setPlayerState({
    settings: { ...defaultVideoSettings(), enabled: true, start: LOOP_START, end: LOOP_END },
  });
  setPlayerState({ global: { ...defaultGlobalSettings(), tail: 0 }, stats: emptyStats() });
  runtime.appliedSpeed = null;
  runtime.externalSpeed = NEUTRAL_SPEED;
  resetPractice();
});

afterEach(() => {
  setPlayerState({ duration: null, playing: false });
  runtime.video = null;
});

describe("attachVideo", () => {
  it("adopts the page's main video", () => {
    attachVideo();
    expect(runtime.video).toBe(videoElement());
  });

  it("does nothing without a video on the page", () => {
    document.body.innerHTML = "";
    attachVideo();
    expect(runtime.video).toBeNull();
  });

  it("leaves the speed handover alone when the same element is attached again", () => {
    attachVideo();
    runtime.appliedSpeed = OWN_SPEED;
    attachVideo();
    expect(runtime.appliedSpeed).toBe(OWN_SPEED);
  });

  it("writes the play state to the store on play and pause", () => {
    let paused = false;
    Object.defineProperty(videoElement(), "paused", { get: () => paused, configurable: true });
    attachVideo();
    expect(playerState().playing).toBe(true);
    paused = true;
    fire("pause");
    expect(playerState().playing).toBe(false);
    paused = false;
    fire("play");
    expect(playerState().playing).toBe(true);
  });

  it("remembers a rate the viewer chose as YouTube's speed", () => {
    attachVideo();
    videoElement().playbackRate = VIEWER_SPEED;
    fire("ratechange");
    expect(runtime.externalSpeed).toBe(VIEWER_SPEED);
  });

  it("does not mistake its own rate for the viewer's", () => {
    attachVideo();
    runtime.appliedSpeed = OWN_SPEED;
    videoElement().playbackRate = OWN_SPEED;
    fire("ratechange");
    expect(runtime.externalSpeed).toBe(NEUTRAL_SPEED);
  });

  it("re-reads YouTube's speed when a new video loads into the same element", () => {
    attachVideo();
    runtime.externalSpeed = VIEWER_SPEED;
    runtime.appliedSpeed = OWN_SPEED;
    videoElement().playbackRate = NEUTRAL_SPEED;
    fire("loadedmetadata");
    expect(runtime.externalSpeed).toBe(NEUTRAL_SPEED);
    expect(runtime.appliedSpeed).toBeNull();
  });

  it("records the duration when a new video loads", () => {
    attachVideo();
    setDuration(LOOP_END);
    fire("loadedmetadata");
    expect(playerState().duration).toBe(LOOP_END);
  });

  it("records the duration of a video that loaded before it was attached", () => {
    setDuration(LOOP_END);
    attachVideo();
    expect(playerState().duration).toBe(LOOP_END);
  });

  it("follows a duration that changes while the video plays", () => {
    attachVideo();
    setDuration(LOOP_END);
    fire("durationchange");
    expect(playerState().duration).toBe(LOOP_END);
    setDuration(Number.POSITIVE_INFINITY);
    fire("durationchange");
    expect(playerState().duration).toBeNull();
  });

  it("runs the loop on every time update", () => {
    attachVideo();
    videoElement().play = () => Promise.resolve();
    videoElement().currentTime = LOOP_END;
    fire("timeupdate");
    expect(playerState().stats.reps).toBe(1);
  });
});

describe("isVideoPlaying", () => {
  it("is false without a video", () => {
    expect(isVideoPlaying()).toBe(false);
  });

  it("is false while the video is paused", () => {
    attachVideo();
    expect(isVideoPlaying()).toBe(false);
  });

  it("is true while the video plays", () => {
    attachVideo();
    Object.defineProperty(videoElement(), "paused", { value: false });
    expect(isVideoPlaying()).toBe(true);
  });
});
