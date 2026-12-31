import {
  type FretboardState,
  isOutsideLoop,
  pointNear,
  roundToStep,
  snappedTime,
  withoutPoint,
  withPoint,
  withPointMoved,
  withPointState,
} from "../core";

import { setEnabled } from "./actions";
import { cancelTail } from "./loop";
import { commitMarks } from "./marks";
import { showPoint } from "./pointTracking";
import { runtime } from "./runtime";
import { isLooping, playerState } from "./store";

export function addPointAtCurrentTime(): void {
  const { video } = runtime;
  if (!video) return;
  const { settings, global } = playerState();
  const current = settings.points;
  const time = snappedTime(settings.grid, roundToStep(video.currentTime), global.beatDivision);
  const next = withPoint(current, time);
  if (next !== current) commitMarks({ points: next }, true);
  const added = pointNear(next, time);
  if (added) showPoint(added.id);
}

export function removePoint(id: string): void {
  commitMarks({ points: withoutPoint(playerState().settings.points, id) }, false);
}

export function movePoint(id: string, time: number): void {
  const current = playerState().settings.points;
  const next = withPointMoved(current, id, time);
  if (next !== current) commitMarks({ points: next }, false);
}

export function setPointState(id: string, state: FretboardState): void {
  const current = playerState().settings.points;
  const next = withPointState(current, id, state);
  if (next !== current) commitMarks({ points: next }, false);
}

export function setChordHere(pointId: string | null, state: FretboardState): void {
  if (!pointId) addPointAtCurrentTime();
  const target = pointId ?? playerState().activePointId;
  if (target) setPointState(target, state);
}

export function goToPoint(id: string): void {
  const { video } = runtime;
  const state = playerState();
  const point = state.settings.points.find((p) => p.id === id);
  if (!video || !point) return;
  const { start, end } = state.settings;
  if (isLooping(state) && isOutsideLoop(point.time, start, end)) setEnabled(false);
  cancelTail();
  video.currentTime = point.time;
  runtime.reachedPointId = id;
  showPoint(id);
}
