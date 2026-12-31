const FULL_TURN = 360;
const QUARTER_TURN = FULL_TURN / 4;

export const angleFromCentre = (
  centre: { x: number; y: number },
  point: { x: number; y: number },
) => {
  const degrees =
    (Math.atan2(point.y - centre.y, point.x - centre.x) * 180) / Math.PI +
    QUARTER_TURN;

  return ((degrees % FULL_TURN) + FULL_TURN) % FULL_TURN;
};
