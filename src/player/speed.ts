import { clampSpeed, nextRampSpeed, sameSpeed } from "../core";

import { NEUTRAL_SPEED, runtime } from "./runtime";
import { currentRamp, isLooping, playerState, setPlayerState, speedActive } from "./store";

function isOwnRate(rate: number): boolean {
  return runtime.appliedSpeed != null && sameSpeed(rate, runtime.appliedSpeed);
}

function setVideoRate(rate: number): void {
  if (!runtime.video) return;
  runtime.appliedSpeed = rate;
  try {
    runtime.video.playbackRate = rate;
  } catch {}
}

export function resetSpeed(): void {
  const { settings } = playerState();
  setPlayerState({
    currentSpeed: clampSpeed(settings.constEnabled ? settings.constSpeed : settings.speedStart),
  });
}

export function applySpeed(): void {
  setVideoRate(playerState().currentSpeed);
}

export function stepSpeed(): void {
  setPlayerState({ currentSpeed: nextRampSpeed(playerState().currentSpeed, currentRamp()) });
}

export function adoptVideoSpeed(): void {
  const rate = runtime.video?.playbackRate ?? 0;
  runtime.externalSpeed = rate > 0 && !isOwnRate(rate) ? rate : NEUTRAL_SPEED;
  runtime.appliedSpeed = null;
}

export function releaseSpeed(): void {
  setVideoRate(runtime.externalSpeed);
}

export function applySpeedIfEnabled(): void {
  resetSpeed();
  if (isLooping(playerState())) applySpeed();
}

export function applySpeedMode(): void {
  if (!isLooping(playerState())) {
    resetSpeed();
    return;
  }
  if (speedActive()) {
    resetSpeed();
    applySpeed();
  } else {
    releaseSpeed();
  }
}

export function onRateChange(): void {
  const { video } = runtime;
  if (!video || runtime.listening) return;
  if (video.playbackRate <= 0 || isOwnRate(video.playbackRate)) return;
  runtime.externalSpeed = video.playbackRate;
  if (!isLooping(playerState()) || !speedActive()) return;
  if (!sameSpeed(video.playbackRate, playerState().currentSpeed)) applySpeed();
}
