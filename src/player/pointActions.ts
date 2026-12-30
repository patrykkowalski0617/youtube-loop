import { type FretPoint, pointNear, roundToStep, withoutPoint, withPoint } from "../core";

import { persistToSaved } from "./actions";
import { followPoints, forgetReachedPoint, showPoint } from "./pointTracking";
import { runtime } from "./runtime";
import { playerState, updateSettings } from "./store";

function setPoints(points: FretPoint[], createSaved: boolean): void {
  updateSettings({ points });
  void persistToSaved({ points }, createSaved);
}

export function addPointAtCurrentTime(): void {
  const { video } = runtime;
  if (!video) return;
  const time = roundToStep(video.currentTime);
  const current = playerState().settings.points;
  const next = withPoint(current, time);
  if (next !== current) setPoints(next, true);
  const added = pointNear(next, time);
  if (!added) return;
  runtime.reachedPointId = added.id;
  showPoint(added.id);
}

export function removePoint(id: string): void {
  setPoints(withoutPoint(playerState().settings.points, id), false);
  forgetReachedPoint();
  showPoint(null);
  followPoints(runtime.video?.currentTime ?? null);
}
