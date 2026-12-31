import { freshReps } from "../core";

import { playerState, setPlayerState } from "./store";

export function armReps(): void {
  const { settings, currentSpeed } = playerState();
  setPlayerState({ repsLeft: freshReps(settings, currentSpeed) });
}

export const repsSpent = (): boolean => playerState().repsLeft === 0;

export function countPass(): void {
  const { repsLeft } = playerState();
  if (repsLeft !== null) setPlayerState({ repsLeft: Math.max(0, repsLeft - 1) });
}
