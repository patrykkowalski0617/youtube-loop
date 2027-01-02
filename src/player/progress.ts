import { calmStep } from "../core";

import { playerState, setPlayerState } from "./store";

const STEP_MS = 500;

let timer: ReturnType<typeof setInterval> | undefined;

function step(): void {
  const { beatTask, progress } = playerState();
  if (beatTask.kind === "working")
    setPlayerState({ progress: calmStep(progress ?? beatTask.fraction, beatTask.fraction) });
  else {
    clearInterval(timer);
    timer = undefined;
  }
}

export function startProgress(): void {
  clearInterval(timer);
  setPlayerState({ progress: 0 });
  timer = setInterval(step, STEP_MS);
}
