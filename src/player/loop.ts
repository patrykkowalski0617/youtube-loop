import {
  LOOP_END_TOLERANCE_SECONDS,
  matchFragmentId,
  MS_PER_SECOND,
  SCRUB_BEFORE_START_TOLERANCE_SECONDS,
} from "../core";

import { playVideo, requestPlayState } from "./playState";
import { followPoints } from "./pointTracking";
import { abandonPass, addGap, completeRep, practiceTick } from "./practice";
import { countPass, repsSpent } from "./reps";
import { NEUTRAL_SPEED, runtime } from "./runtime";
import { applySpeed, stepSpeed } from "./speed";
import { isLooping, playerState, speedActive } from "./store";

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

export function seekToStart(): void {
  if (!runtime.video) return;
  runtime.video.currentTime = segmentStart();
  resetLoopRate();
}

export function restartLoop(): void {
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

export const atLoopEnd = (video: HTMLVideoElement): boolean => {
  const { end } = playerState().settings;
  return end != null && video.currentTime >= end - LOOP_END_TOLERANCE_SECONDS;
};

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
