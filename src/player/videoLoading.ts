import {
  emptyHistory,
  emptyStats,
  normalizeVideoSettings,
  playsTheSame,
  type VideoSettings,
} from "../core";
import { loadVideoSettings, loadVideoStats } from "../storage";

import { cancelTail, resetLoopRate, stopPass } from "./loop";
import { followPoints, forgetReachedPoint } from "./pointTracking";
import { endPractice } from "./practice";
import { armReps } from "./reps";
import { videoTime } from "./runtime";
import { applySpeed, releaseSpeed, resetSpeed } from "./speed";
import { isLooping, playerState, setPlayerState, speedActive, updateSettings } from "./store";

export function applySettings(next: VideoSettings, keepMarksIfPresent: boolean): void {
  stopPass();
  const current = playerState().settings;
  const fragments =
    keepMarksIfPresent && current.fragments.length ? current.fragments : next.fragments;
  const points = keepMarksIfPresent && current.points.length ? current.points : next.points;
  const grid = keepMarksIfPresent ? (current.grid ?? next.grid) : next.grid;
  setPlayerState({ settings: { ...next, fragments, points, grid } });
  cancelTail();
  resetSpeed();
  if (isLooping(playerState()) && speedActive()) applySpeed();
  else releaseSpeed();
  setPlayerState({ repsBeforeRamp: null });
  armReps();
}

export async function loadForVideo(videoId: string | null): Promise<void> {
  endPractice();
  setPlayerState({
    videoId,
    activePointId: null,
    statsUndo: null,
    markHistory: emptyHistory(),
    rowStarts: [],
    beatTask: { kind: "idle" },
    settings: normalizeVideoSettings(null),
    stats: emptyStats(),
  });
  cancelTail();
  resetLoopRate();
  forgetReachedPoint();
  if (!videoId) {
    return;
  }
  const [stats, settings] = await Promise.all([
    loadVideoStats(videoId),
    loadVideoSettings(videoId),
  ]);
  if (playerState().videoId !== videoId) return;
  setPlayerState({ stats });
  applySettings(settings, false);
  followPoints(videoTime());
}

export async function adoptPulledData(): Promise<void> {
  const { videoId } = playerState();
  if (!videoId) return;
  const [stats, settings] = await Promise.all([
    loadVideoStats(videoId),
    loadVideoSettings(videoId),
  ]);
  if (playerState().videoId !== videoId) return;
  setPlayerState({ stats });
  if (playsTheSame(playerState().settings, settings)) updateSettings(settings);
  else applySettings(settings, false);
  forgetReachedPoint();
  followPoints(videoTime());
}
