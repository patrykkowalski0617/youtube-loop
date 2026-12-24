import {
  LOOP_END_TOLERANCE_SECONDS,
  matchFragmentId,
  MS_PER_SECOND,
  SCRUB_BEFORE_START_TOLERANCE_SECONDS,
} from "../core";

import { abandonPass, addGap, completeRep, practiceTick } from "./practice";
import { applySpeed, resetSpeed, stepSpeed } from "./speed";
import { NEUTRAL_SPEED, notify, type PlayState, speedActive, store } from "./store";

const ENFORCE_PLAY_STATE_TRIES = 6;
const ENFORCE_PLAY_STATE_INTERVAL_MS = 40;

const segmentStart = (): number => store.settings.start ?? 0;

export function resetLoopRate(): void {
  store.loopRateMin = Number.POSITIVE_INFINITY;
}

export function stopPass(): void {
  abandonPass();
  resetLoopRate();
}

export function cancelTail(): void {
  if (store.tailTimer) {
    clearTimeout(store.tailTimer);
    store.tailTimer = null;
  }
  store.inTail = false;
}

function playVideo(video: HTMLVideoElement): void {
  video.play().catch(() => undefined);
}

export function seekToStart(): void {
  if (!store.video) return;
  store.video.currentTime = segmentStart();
  resetLoopRate();
}

function restartLoop(): void {
  const { video, settings } = store;
  if (!video) return;
  if (settings.speedEnabled) {
    stepSpeed();
    applySpeed();
  } else if (settings.constEnabled) {
    applySpeed();
  }
  seekToStart();
  if (video.paused) playVideo(video);
}

function enforceDesiredState(): void {
  let tries = 0;
  const enforce = (): void => {
    const { video, desiredPlayState } = store;
    if (!video || desiredPlayState == null) return;
    if (desiredPlayState === "pause" && !video.paused) video.pause();
    if (desiredPlayState === "play" && video.paused) playVideo(video);
    if (++tries < ENFORCE_PLAY_STATE_TRIES) setTimeout(enforce, ENFORCE_PLAY_STATE_INTERVAL_MS);
    else store.desiredPlayState = null;
  };
  enforce();
}

function requestPlayState(next: PlayState): void {
  store.desiredPlayState = next;
  enforceDesiredState();
  notify("settings");
}

const atLoopEnd = (video: HTMLVideoElement): boolean =>
  store.settings.end != null &&
  video.currentTime >= store.settings.end - LOOP_END_TOLERANCE_SECONDS;

/** @internal */
export function stopPlayback(): void {
  if (!store.video) return;
  cancelTail();
  requestPlayState("pause");
}

/** @internal */
export function resumePlayback(): void {
  const { video } = store;
  if (!video) return;
  cancelTail();
  if (store.settings.enabled && atLoopEnd(video)) restartLoop();
  requestPlayState("play");
}

export function playFromStart(): void {
  if (!store.video) return;
  cancelTail();
  resetSpeed();
  if (store.settings.enabled && speedActive()) applySpeed();
  seekToStart();
  requestPlayState("play");
}

export function togglePlayback(): void {
  const { video } = store;
  if (!video) return;
  if (video.paused) resumePlayback();
  else stopPlayback();
}

export function toggleLoopPlayback(): void {
  const { video } = store;
  if (!video) return;
  if (video.paused) playFromStart();
  else stopPlayback();
}

function completeLoopPass(): void {
  const { video, settings } = store;
  if (settings.start == null || settings.end == null) return;
  const rate = video && video.playbackRate > 0 ? video.playbackRate : NEUTRAL_SPEED;
  const segmentSeconds = settings.end - settings.start;
  completeRep({
    segmentSeconds,
    expectedSeconds: segmentSeconds / rate,
    tempo: Number.isFinite(store.loopRateMin) ? store.loopRateMin : rate,
    trackTempo: speedActive(),
    targetTempo: settings.speedEnabled ? settings.speedTarget : settings.constSpeed,
    fragmentId: matchFragmentId(settings.fragments, settings.start, settings.end),
  });
  resetLoopRate();
}

function startTail(seconds: number): void {
  const { video } = store;
  if (!video) return;
  store.inTail = true;
  video.pause();
  store.tailTimer = setTimeout(() => {
    store.tailTimer = null;
    store.inTail = false;
    addGap(seconds);
    if (store.settings.enabled) restartLoop();
  }, seconds * MS_PER_SECOND);
}

const inLoopPass = (): boolean =>
  store.settings.enabled && !store.inTail && store.settings.end != null;

export function onTimeUpdate(): void {
  const { video, settings, inTail } = store;
  if (!video) return;
  practiceTick(inLoopPass());
  if (!settings.enabled || inTail) return;
  const { start, end } = settings;
  if (end == null) return;
  if (video.playbackRate > 0) store.loopRateMin = Math.min(store.loopRateMin, video.playbackRate);
  if (atLoopEnd(video)) {
    completeLoopPass();
    const tail = store.global.tail > 0 ? store.global.tail : 0;
    if (tail > 0) startTail(tail);
    else restartLoop();
  } else if (start != null && video.currentTime < start - SCRUB_BEFORE_START_TOLERANCE_SECONDS) {
    video.currentTime = start;
  }
}
