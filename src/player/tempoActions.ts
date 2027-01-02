import {
  clampReps,
  clampSpeed,
  DEFAULT_CONST_SPEED,
  DEFAULT_SPEED_START,
  DEFAULT_SPEED_STEP,
  DEFAULT_SPEED_TARGET,
  rampPasses,
  type SpeedMode,
  speedModeFlags,
  speedModeOf,
} from "../core";

import { armReps } from "./reps";
import { persistSettings } from "./saving";
import { applySpeedIfEnabled, applySpeedMode } from "./speed";
import { currentRamp, playerState, setPlayerState, updateSettings } from "./store";

function carryRepsAcrossRamp(wasRamp: boolean): void {
  const { settings, repsLeft, repsBeforeRamp } = playerState();
  if (settings.speedEnabled === wasRamp) {
    armReps();
    return;
  }
  if (!wasRamp) {
    setPlayerState({ repsBeforeRamp: repsLeft });
    armReps();
    return;
  }
  if (repsBeforeRamp === null) armReps();
  else setPlayerState({ repsLeft: repsBeforeRamp, repsBeforeRamp: null });
}

export function setSpeedMode(mode: SpeedMode): void {
  const wasRamp = playerState().settings.speedEnabled;
  updateSettings(speedModeFlags(mode));
  persistSettings();
  applySpeedMode();
  carryRepsAcrossRamp(wasRamp);
}

export function setLoopReps(value: number): void {
  const { settings, currentSpeed } = playerState();
  const reps = clampReps(value);
  if (settings.speedEnabled) {
    setPlayerState({ repsLeft: Math.max(reps, rampPasses(currentSpeed, currentRamp())) });
    return;
  }
  updateSettings({ loopReps: reps });
  armReps();
  persistSettings();
}

export function setConstSpeed(value: number): void {
  updateSettings({ constSpeed: Number.isFinite(value) ? clampSpeed(value) : DEFAULT_CONST_SPEED });
  if (speedModeOf(playerState().settings) === "off") setSpeedMode("fixed");
  else if (playerState().settings.constEnabled) applySpeedIfEnabled();
  persistSettings();
}

export function setSpeedStart(value: number): void {
  updateSettings({ speedStart: Number.isFinite(value) ? clampSpeed(value) : DEFAULT_SPEED_START });
  if (playerState().settings.speedEnabled) applySpeedIfEnabled();
  armReps();
  persistSettings();
}

export function setSpeedTarget(value: number): void {
  updateSettings({
    speedTarget: Number.isFinite(value) ? clampSpeed(value) : DEFAULT_SPEED_TARGET,
  });
  if (playerState().settings.speedEnabled) armReps();
  persistSettings();
}

export function setSpeedStep(value: number): void {
  updateSettings({ speedStep: Number.isFinite(value) && value > 0 ? value : DEFAULT_SPEED_STEP });
  if (playerState().settings.speedEnabled) armReps();
  persistSettings();
}
