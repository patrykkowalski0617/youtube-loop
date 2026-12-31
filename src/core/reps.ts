import { ENDLESS_LOOP_REPS, MAX_LOOP_REPS } from "./constants";
import { clampSpeed, nextRampSpeed, sameSpeed, type SpeedRamp } from "./speed";
import { type VideoSettings } from "./types";

export const clampReps = (reps: number): number =>
  Math.min(MAX_LOOP_REPS, Math.max(ENDLESS_LOOP_REPS, Math.round(reps)));

export function rampPasses(current: number, ramp: SpeedRamp): number {
  const target = clampSpeed(ramp.target);
  let speed = current;
  let passes = 1;
  while (!sameSpeed(speed, target) && passes < MAX_LOOP_REPS) {
    speed = nextRampSpeed(speed, ramp);
    passes += 1;
  }
  return passes;
}

export function freshReps(settings: VideoSettings, currentSpeed: number): number | null {
  if (settings.speedEnabled) {
    return rampPasses(currentSpeed, {
      start: settings.speedStart,
      target: settings.speedTarget,
      step: settings.speedStep,
    });
  }
  return settings.loopReps === ENDLESS_LOOP_REPS ? null : settings.loopReps;
}
