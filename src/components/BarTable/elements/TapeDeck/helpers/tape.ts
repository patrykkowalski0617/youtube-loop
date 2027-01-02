import { POSTS, REELS, ROLLER_RADIUS, ROLLERS, type Round } from "./face";

const SPEED_STEPS = 20;

type Turn = 1 | -1;

interface Bend extends Round {
  turn: Turn;
}

interface Touch {
  x: number;
  y: number;
}

/** @internal */
export const EMPTY_PACK = 33;
const FULL_PACK = 70;

export const ROLLER_SPEED = FULL_PACK / ROLLER_RADIUS;

const rounded = (value: number): number => Number(value.toFixed(2));

export function packRadius(share: number): number {
  const wound = Math.min(1, Math.max(0, share));
  return Math.sqrt(EMPTY_PACK ** 2 + wound * (FULL_PACK ** 2 - EMPTY_PACK ** 2));
}

export const turningSpeed = (pack: number): number =>
  Math.round((FULL_PACK / pack) * SPEED_STEPS) / SPEED_STEPS;

function straight(from: Bend, to: Bend): [Touch, Touch] {
  const [across, down] = [to.x - from.x, to.y - from.y];
  const length = Math.hypot(across, down);
  const lean = (from.turn * from.radius - to.turn * to.radius) / length;
  const upright = Math.sqrt(1 - lean ** 2);
  const normal = {
    x: (across * lean - down * upright) / length,
    y: (down * lean + across * upright) / length,
  };
  const touch = ({ x, y, radius, turn }: Bend): Touch => ({
    x: rounded(x + turn * radius * normal.x),
    y: rounded(y + turn * radius * normal.y),
  });
  return [touch(from), touch(to)];
}

export function tapeLine(left: number, right: number): string {
  const bends: Bend[] = [
    { ...REELS.left, radius: left, turn: 1 },
    { ...ROLLERS.left, turn: 1 },
    { ...POSTS.left, turn: -1 },
    { ...POSTS.right, turn: -1 },
    { ...ROLLERS.right, turn: 1 },
    { ...REELS.right, radius: right, turn: 1 },
  ];
  return bends
    .slice(1)
    .map((bend, i) => {
      const before = bends[i] ?? bend;
      const [from, to] = straight(before, bend);
      const around = `A${before.radius} ${before.radius} 0 0 ${before.turn === 1 ? 0 : 1} ${from.x} ${from.y}`;
      return `${i === 0 ? `M${from.x} ${from.y}` : around}L${to.x} ${to.y}`;
    })
    .join("");
}
