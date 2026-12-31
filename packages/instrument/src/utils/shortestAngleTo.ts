const FULL_TURN = 360;
const HALF_TURN = FULL_TURN / 2;

export const shortestAngleTo = (current: number, target: number): number => {
  const delta =
    (((target - current) % FULL_TURN) + FULL_TURN + HALF_TURN) % FULL_TURN -
    HALF_TURN;

  return current + delta;
};
