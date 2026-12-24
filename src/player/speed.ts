import { clampSpeed, isRampAtTarget, nextRampSpeed, sameSpeed } from "../core";

import { NEUTRAL_SPEED, runtime } from "./runtime";
import { currentRamp, notify, playerState, speedActive } from "./store";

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
  runtime.currentSpeed = clampSpeed(
    settings.constEnabled ? settings.constSpeed : settings.speedStart,
  );
}

export function applySpeed(): void {
  setVideoRate(runtime.currentSpeed);
  notify("status");
}

export function stepSpeed(): void {
  runtime.currentSpeed = nextRampSpeed(runtime.currentSpeed, currentRamp());
}

export function isAtSpeedTarget(): boolean {
  const { enabled, speedEnabled } = playerState().settings;
  if (!enabled || !speedEnabled) return false;
  return isRampAtTarget(runtime.currentSpeed, currentRamp());
}

export function adoptVideoSpeed(): void {
  const rate = runtime.video?.playbackRate ?? 0;
  runtime.externalSpeed = rate > 0 && !isOwnRate(rate) ? rate : NEUTRAL_SPEED;
  runtime.appliedSpeed = null;
}

export function releaseSpeed(): void {
  setVideoRate(runtime.externalSpeed);
}

export function applySpeedMode(): void {
  if (!playerState().settings.enabled) {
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
  if (!video || video.playbackRate <= 0 || isOwnRate(video.playbackRate)) return;
  runtime.externalSpeed = video.playbackRate;
  if (!playerState().settings.enabled || !speedActive()) return;
  if (!sameSpeed(video.playbackRate, runtime.currentSpeed)) applySpeed();
}
