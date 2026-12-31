import { pointAt } from "../core";

import { runtime } from "./runtime";
import { playerState, setPlayerState } from "./store";

export function showPoint(activePointId: string | null): void {
  setPlayerState({ activePointId });
}

export function forgetReachedPoint(): void {
  runtime.reachedPointId = null;
}

export function followPoints(time: number | null): void {
  if (time == null || runtime.listening) return;
  const reached = pointAt(playerState().settings.points, time)?.id ?? null;
  if (reached === runtime.reachedPointId) return;
  runtime.reachedPointId = reached;
  showPoint(reached);
}
