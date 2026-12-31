import {
  LOOP_END_TOLERANCE_SECONDS,
  matchFragmentId,
  MS_PER_SECOND,
  SCRUB_BEFORE_START_TOLERANCE_SECONDS,
} from "../core";

import { followPoints } from "./pointTracking";
import { abandonPass, addGap, completeRep, practiceTick } from "./practice";
import { armReps, countPass, repsSpent } from "./reps";
import { NEUTRAL_SPEED, type PlayState, runtime } from "./runtime";
import { applySpeed, resetSpeed, stepSpeed } from "./speed";
import { isLooping, playerState, speedActive } from "./store";

const ENFORCE_PLAY_STATE_TRIES = 6;
const ENFORCE_PLAY_STATE_INTERVAL_MS = 40;

const segmentStart = (): number => playerState().settings.start ?? 0;

export function resetLoopRate(): void {
  runtime.loopRateMin = Number.POSITIVE_INFINITY;
}

export function stopPass(): void {
  abandonPass();
  resetLoopRate();
}

export function cancelTail(): void {
  if (runtime.tailTimer) {
    clearTimeout(runtime.tailTimer);
    runtime.tailTimer = null;
  }
  runtime.inTail = false;
}

function playVideo(video: HTMLVideoElement): void {
  video.play().catch(() => undefined);
}

export function seekToStart(): void {
  if (!runtime.video) return;
  runtime.video.currentTime = segmentStart();
  resetLoopRate();
}

function restartLoop(): void {
  const { video } = runtime;
  const { settings } = playerState();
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
    const { video, desiredPlayState } = runtime;
    if (!video || desiredPlayState == null) return;
    if (desiredPlayState === "pause" && !video.paused) video.pause();
    if (desiredPlayState === "play" && video.paused) playVideo(video);
    if (++tries < ENFORCE_PLAY_STATE_TRIES) setTimeout(enforce, ENFORCE_PLAY_STATE_INTERVAL_MS);
    else runtime.desiredPlayState = null;
  };
  enforce();
}

function requestPlayState(next: PlayState): void {
  runtime.desiredPlayState = next;
  enforceDesiredState();
}

const atLoopEnd = (video: HTMLVideoElement): boolean => {
  const { end } = playerState().settings;
  return end != null && video.currentTime >= end - LOOP_END_TOLERANCE_SECONDS;
};

/** @internal */
export function stopPlayback(): void {
  if (!runtime.video) return;
  cancelTail();
  requestPlayState("pause");
}

export function restartSpentRun(): void {
  const { video } = runtime;
  if (!video || !isLooping(playerState()) || !repsSpent()) return;
  resetSpeed();
  armReps();
  if (speedActive()) applySpeed();
  if (atLoopEnd(video)) seekToStart();
}

/** @internal */
export function resumePlayback(): void {
  const { video } = runtime;
  if (!video) return;
  cancelTail();
  restartSpentRun();
  if (isLooping(playerState()) && atLoopEnd(video)) restartLoop();
  requestPlayState("play");
}

export function playFromStart(): void {
  if (!runtime.video) return;
  cancelTail();
  resetSpeed();
  armReps();
  if (isLooping(playerState()) && speedActive()) applySpeed();
  seekToStart();
  requestPlayState("play");
}

export function togglePlayback(): void {
  const { video } = runtime;
  if (!video) return;
  if (video.paused) resumePlayback();
  else stopPlayback();
}

export function toggleLoopPlayback(): void {
  const { video } = runtime;
  if (!video) return;
  if (video.paused) playFromStart();
  else stopPlayback();
}

function completeLoopPass(): void {
  const { video } = runtime;
  const { settings } = playerState();
  if (settings.start == null || settings.end == null) return;
  const rate = video && video.playbackRate > 0 ? video.playbackRate : NEUTRAL_SPEED;
  const segmentSeconds = settings.end - settings.start;
  completeRep({
    segmentSeconds,
    expectedSeconds: segmentSeconds / rate,
    tempo: Number.isFinite(runtime.loopRateMin) ? runtime.loopRateMin : rate,
    trackTempo: speedActive(),
    targetTempo: settings.speedEnabled ? settings.speedTarget : settings.constSpeed,
    fragmentId: matchFragmentId(settings.fragments, settings.start, settings.end),
  });
  resetLoopRate();
}

function startTail(seconds: number): void {
  const { video } = runtime;
  if (!video) return;
  runtime.inTail = true;
  video.pause();
  runtime.tailTimer = setTimeout(() => {
    runtime.tailTimer = null;
    runtime.inTail = false;
    addGap(seconds);
    if (isLooping(playerState())) restartLoop();
  }, seconds * MS_PER_SECOND);
}

const inLoopPass = (): boolean => {
  const state = playerState();
  return isLooping(state) && !runtime.inTail && state.settings.end != null;
};

export function onTimeUpdate(): void {
  const { video, inTail } = runtime;
  const { settings, global } = playerState();
  if (!video || runtime.listening) return;
  followPoints(video.currentTime);
  practiceTick(inLoopPass());
  if (!isLooping(playerState()) || inTail) return;
  const { start, end } = settings;
  if (end == null) return;
  if (video.playbackRate > 0)
    runtime.loopRateMin = Math.min(runtime.loopRateMin, video.playbackRate);
  if (atLoopEnd(video)) {
    if (repsSpent()) return;
    completeLoopPass();
    countPass();
    if (repsSpent()) {
      requestPlayState("pause");
      return;
    }
    const tail = global.tail > 0 ? global.tail : 0;
    if (tail > 0) startTail(tail);
    else restartLoop();
  } else if (start != null && video.currentTime < start - SCRUB_BEFORE_START_TOLERANCE_SECONDS) {
    video.currentTime = start;
  }
}
