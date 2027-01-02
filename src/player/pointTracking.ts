import { MS_PER_SECOND, pointAhead, pointAt } from "../core";

import { runtime } from "./runtime";
import { isLooping, playerState, setPlayerState } from "./store";

const DRAWING_LEAD_SECONDS = 0.08;
const LOOP_END_GUARD_SECONDS = 0.02;

let nextPointTimer: ReturnType<typeof setTimeout> | undefined;

export function showPoint(activePointId: string | null): void {
  setPlayerState({ activePointId });
}

export function forgetReachedPoint(): void {
  runtime.reachedPointId = null;
}

function earliestShown(time: number): number {
  const { start } = playerState().settings;
  if (runtime.soughtTime !== null && time < runtime.soughtTime) runtime.soughtTime = null;
  const loopStart = isLooping(playerState()) && start != null && time >= start ? start : 0;
  return Math.max(loopStart, runtime.soughtTime ?? 0);
}

export function chordTime(time: number): number {
  const { video } = runtime;
  if (!video || video.paused) return time;
  const late = playerState().global.chordLatency / MS_PER_SECOND;
  const shown = time + (DRAWING_LEAD_SECONDS - late) * video.playbackRate;
  if (shown <= time) return Math.min(time, Math.max(shown, earliestShown(time)));
  const { end } = playerState().settings;
  if (!isLooping(playerState()) || end == null) return shown;
  return Math.max(time, Math.min(shown, end - LOOP_END_GUARD_SECONDS));
}

function awaitNextPoint(drawn: number): void {
  clearTimeout(nextPointTimer);
  const { video } = runtime;
  if (!video || video.paused || video.playbackRate <= 0) return;
  const next = pointAhead(playerState().settings.points, drawn);
  if (!next) return;
  const wait = ((next.time - drawn) / video.playbackRate) * MS_PER_SECOND;
  nextPointTimer = setTimeout(() => {
    if (runtime.video === video && !video.paused) followPoints(video.currentTime);
  }, wait);
}

export function followPoints(time: number | null): void {
  if (time == null || runtime.listening) return;
  const drawn = chordTime(time);
  awaitNextPoint(drawn);
  const reached = pointAt(playerState().settings.points, drawn)?.id ?? null;
  if (reached === runtime.reachedPointId) return;
  runtime.reachedPointId = reached;
  showPoint(reached);
}
