import {
  type BarPart,
  type FretboardState,
  type FretPoint,
  isOutsideLoop,
  tableGrid,
  withChordInBars,
  withoutPoint,
  withPointMoved,
  withPointState,
} from "../core";

import { cancelTail } from "./loop";
import { setEnabled } from "./loopActions";
import { commitMarks, undoMarks } from "./marks";
import { showPoint } from "./pointTracking";
import { runtime } from "./runtime";
import { isLooping, playerState } from "./store";

const JUST_INSIDE_SECONDS = 0.001;

export function removePoint(id: string): void {
  commitMarks({ points: withoutPoint(playerState().settings.points, id) }, false);
}

export function movePoint(id: string, time: number): void {
  const current = playerState().settings.points;
  const next = withPointMoved(current, id, time);
  if (next !== current) commitMarks({ points: next }, false);
}

export function replacePoints(points: FretPoint[]): void {
  commitMarks({ points }, false);
}

export function setPointState(id: string, state: FretboardState): void {
  const current = playerState().settings.points;
  const next = withPointState(current, id, state);
  if (next !== current) commitMarks({ points: next }, false);
}

export function takeBackChords(placed: FretPoint[] | null): void {
  if (placed && playerState().settings.points === placed) undoMarks();
}

export function setChordInBars(bars: number[], part: BarPart, state: FretboardState): FretPoint[] {
  const { settings } = playerState();
  const { points } = settings;
  const grid = tableGrid(settings.grid, points);
  if (grid) commitMarks({ points: withChordInBars(grid, points, bars, part, state) }, true);
  return playerState().settings.points;
}

export function goToTime(time: number): void {
  const { video } = runtime;
  if (!video) return;
  const state = playerState();
  const { start, end } = state.settings;
  if (isLooping(state) && isOutsideLoop(time, start, end)) setEnabled(false);
  cancelTail();
  runtime.soughtTime = time;
  video.currentTime = time + JUST_INSIDE_SECONDS;
}

export function goToPoint(id: string): void {
  const point = playerState().settings.points.find((p) => p.id === id);
  if (!runtime.video || !point) return;
  goToTime(point.time);
  runtime.reachedPointId = id;
  showPoint(id);
}
