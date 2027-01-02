import { type Fragment } from "../core";

import { cancelTail, seekToStart, stopPass } from "./loop";
import { armReps } from "./reps";
import { runtime } from "./runtime";
import { persistSettings } from "./saving";
import { applySpeed, applySpeedIfEnabled, releaseSpeed, resetSpeed } from "./speed";
import { isLooping, playerState, setPlayerState, speedActive, updateSettings } from "./store";

export function setEnabled(enabled: boolean): void {
  updateSettings({ enabled });
  if (!enabled) {
    stopPass();
    cancelTail();
    releaseSpeed();
  } else if (speedActive()) applySpeedIfEnabled();
  armReps();
  persistSettings();
}

export function setDocked(docked: boolean): void {
  if (playerState().docked === docked) return;
  setPlayerState({ docked });
  if (!docked) {
    stopPass();
    cancelTail();
    releaseSpeed();
  } else if (isLooping(playerState()) && speedActive()) applySpeedIfEnabled();
}

export function toggleEnabled(): void {
  setEnabled(!playerState().settings.enabled);
}

export function loadFragment(f: Fragment): void {
  stopPass();
  updateSettings({ start: f.start, end: f.end, enabled: true });
  cancelTail();
  armReps();
  if (runtime.video) {
    seekToStart();
    if (speedActive()) {
      resetSpeed();
      applySpeed();
    }
  }
  persistSettings();
}

export function unloadFragment(): void {
  updateSettings({ start: null, end: null });
  setEnabled(false);
}

export function loopRange(start: number, end: number): void {
  stopPass();
  updateSettings({ start, end, enabled: true });
  cancelTail();
  const { video } = runtime;
  if (video && (video.paused || video.currentTime < start || video.currentTime >= end)) {
    seekToStart();
  }
  if (video && speedActive()) applySpeedIfEnabled();
  armReps();
  persistSettings();
}
