// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings, defaultVideoSettings, emptyStats } from "../core";

import { removeMarkers } from "./markers";
import { resetPractice } from "./practice";
import { type ChangeKind, NEUTRAL_SPEED, store, subscribe } from "./store";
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

const fire = (type: string): void => {
  videoElement().dispatchEvent(new Event(type));
};

let changes: ChangeKind[] = [];
let unsubscribe: () => void = () => undefined;

beforeEach(() => {
  document.body.innerHTML = PLAYER_MARKUP;
  store.video = null;
  store.settings = { ...defaultVideoSettings(), enabled: true, start: LOOP_START, end: LOOP_END };
  store.global = { ...defaultGlobalSettings(), tail: 0 };
  store.stats = emptyStats();
  store.appliedSpeed = null;
  store.externalSpeed = NEUTRAL_SPEED;
  resetPractice();
  changes = [];
  unsubscribe = subscribe((kind) => changes.push(kind));
});

afterEach(() => {
  unsubscribe();
  removeMarkers();
  store.video = null;
});

describe("attachVideo", () => {
  it("adopts the page's main video", () => {
    attachVideo();
    expect(store.video).toBe(videoElement());
  });

  it("does nothing without a video on the page", () => {
    document.body.innerHTML = "";
    attachVideo();
    expect(store.video).toBeNull();
  });

  it("leaves the speed handover alone when the same element is attached again", () => {
    attachVideo();
    store.appliedSpeed = OWN_SPEED;
    attachVideo();
    expect(store.appliedSpeed).toBe(OWN_SPEED);
  });

  it("reports play and pause as a play-state change", () => {
    attachVideo();
    fire("play");
    fire("pause");
    expect(changes).toEqual(["playState", "playState"]);
  });

  it("remembers a rate the viewer chose as YouTube's speed", () => {
    attachVideo();
    videoElement().playbackRate = VIEWER_SPEED;
    fire("ratechange");
    expect(store.externalSpeed).toBe(VIEWER_SPEED);
  });

  it("does not mistake its own rate for the viewer's", () => {
    attachVideo();
    store.appliedSpeed = OWN_SPEED;
    videoElement().playbackRate = OWN_SPEED;
    fire("ratechange");
    expect(store.externalSpeed).toBe(NEUTRAL_SPEED);
  });

  it("re-reads YouTube's speed when a new video loads into the same element", () => {
    attachVideo();
    store.externalSpeed = VIEWER_SPEED;
    store.appliedSpeed = OWN_SPEED;
    videoElement().playbackRate = NEUTRAL_SPEED;
    fire("loadedmetadata");
    expect(store.externalSpeed).toBe(NEUTRAL_SPEED);
    expect(store.appliedSpeed).toBeNull();
  });

  it("draws the markers when a new video loads", () => {
    attachVideo();
    fire("loadedmetadata");
    expect(document.getElementById("ytloop-markers")).not.toBeNull();
  });

  it("runs the loop on every time update", () => {
    attachVideo();
    videoElement().play = () => Promise.resolve();
    videoElement().currentTime = LOOP_END;
    fire("timeupdate");
    expect(store.stats.reps).toBe(1);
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
