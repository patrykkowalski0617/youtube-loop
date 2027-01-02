import { atLoopEnd, cancelTail, restartLoop, seekToStart } from "./loop";
import { requestPlayState } from "./playState";
import { armReps, repsSpent } from "./reps";
import { runtime } from "./runtime";
import { applySpeed, resetSpeed } from "./speed";
import { isLooping, playerState, speedActive } from "./store";

/** @internal */
export function stopPlayback(): void {
  if (!runtime.video) return;
  cancelTail();
  requestPlayState("pause");
}

export function restartSpentRun(): void {
  const { video } = runtime;
  if (!video || !isLooping(playerState()) || !repsSpent()) return;
  resetSpeed();
  armReps();
  if (speedActive()) applySpeed();
  if (atLoopEnd(video)) seekToStart();
}

/** @internal */
export function resumePlayback(): void {
  const { video } = runtime;
  if (!video) return;
  cancelTail();
  restartSpentRun();
  if (isLooping(playerState()) && atLoopEnd(video)) restartLoop();
  requestPlayState("play");
}

export function playFromStart(): void {
  if (!runtime.video) return;
  cancelTail();
  resetSpeed();
  armReps();
  if (isLooping(playerState()) && speedActive()) applySpeed();
  seekToStart();
  requestPlayState("play");
}

export function togglePlayback(): void {
  const { video } = runtime;
  if (!video) return;
  if (video.paused) resumePlayback();
  else stopPlayback();
}

export function toggleLoopPlayback(): void {
  const { video } = runtime;
  if (!video) return;
  if (video.paused) playFromStart();
  else stopPlayback();
}
