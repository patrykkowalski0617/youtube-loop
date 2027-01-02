const SHARE_OF_GAP = 0.12;
const LONGEST_STEP = 0.01;
const ROOM_AHEAD = 0.25;
const SHARE_OF_ROOM = 0.01;
const ALMOST_DONE = 0.99;

export function calmStep(shown: number, target: number): number {
  const catchingUp = Math.min(LONGEST_STEP, (Math.min(ALMOST_DONE, target) - shown) * SHARE_OF_GAP);
  const room = Math.min(ALMOST_DONE, target + ROOM_AHEAD) - shown;
  return shown + Math.max(0, catchingUp, room * SHARE_OF_ROOM);
}
