import { followingSegment, isMarkedSegment, roundToStep, segmentFrom } from "../core";

import { armReps } from "./reps";
import { runtime, videoTime } from "./runtime";
import { persistSettings } from "./saving";
import { playerState, updateSettings } from "./store";

const atTimeStep = (value: number | null): number | null =>
  value == null || !Number.isFinite(value) ? null : roundToStep(value);

export function setStart(value: number | null): void {
  updateSettings({ start: atTimeStep(value) });
  armReps();
  persistSettings();
}

export function setEnd(value: number | null): void {
  updateSettings({ end: atTimeStep(value) });
  armReps();
  persistSettings();
}

export function setStartFromVideo(): void {
  const now = videoTime();
  if (now == null) return;
  setStart(now);
}

export function setEndFromVideo(): void {
  const now = videoTime();
  if (now == null) return;
  setEnd(now);
}

export function advanceSegment(): void {
  const { start, end } = playerState().settings;
  const duration = runtime.video?.duration ?? Number.NaN;
  const now = videoTime();
  const next = isMarkedSegment(start, end)
    ? followingSegment(end, duration)
    : now == null
      ? null
      : segmentFrom(now, duration);
  if (!next) return;
  updateSettings({ start: atTimeStep(next.start), end: atTimeStep(next.end) });
  armReps();
  persistSettings();
}
