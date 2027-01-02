import { REEL_RADIUS } from "./face";

const WINDOWS = 6;
const SPOKE = 5;
const RIM = 12;
const PLATE = 31;
const CORNER = 3;
const EDGE = 0.5;

export const SPINDLE_HOLE = { cx: 0, cy: 0, r: 8 };
export const THREAD_HOLE = { cx: 0, cy: 18, r: 5 };
export const REEL_BOX = [-REEL_RADIUS, -REEL_RADIUS, 2 * REEL_RADIUS, 2 * REEL_RADIUS].join();

const rounded = (value: number): number => Number(value.toFixed(2));

const around = (angle: number, radius: number): string =>
  `${rounded(Math.cos(angle) * radius)} ${rounded(Math.sin(angle) * radius)}`;

const spokeAngle = (radius: number): number => Math.asin(SPOKE / radius);

function reelWindow(from: number, to: number, outer: number): string {
  const [near, far] = [PLATE + CORNER, outer - CORNER];
  const start = (radius: number): number => from + spokeAngle(radius);
  const end = (radius: number): number => to - spokeAngle(radius);
  const [nearTurn, farTurn] = [CORNER / PLATE, CORNER / outer];
  return [
    `M${around(start(near), near)}`,
    `L${around(start(far), far)}`,
    `Q${around(start(outer), outer)} ${around(start(outer) + farTurn, outer)}`,
    `A${outer} ${outer} 0 0 1 ${around(end(outer) - farTurn, outer)}`,
    `Q${around(end(outer), outer)} ${around(end(far), far)}`,
    `L${around(end(near), near)}`,
    `Q${around(end(PLATE), PLATE)} ${around(end(PLATE) - nearTurn, PLATE)}`,
    `A${PLATE} ${PLATE} 0 0 0 ${around(start(PLATE) + nearTurn, PLATE)}`,
    `Q${around(start(PLATE), PLATE)} ${around(start(near), near)}Z`,
  ].join("");
}

function reelShape(radius: number): string {
  const step = (2 * Math.PI) / WINDOWS;
  const half = `A${radius} ${radius} 0 1 1`;
  const windows = Array.from({ length: WINDOWS }, (_, i) =>
    reelWindow(i * step, (i + 1) * step, radius - RIM),
  );
  return [`M${radius} 0${half} ${-radius} 0${half} ${radius} 0Z`, ...windows].join("");
}

const hole = ({ cx, cy, r }: typeof SPINDLE_HOLE): string =>
  `M${cx + r} ${cy}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0Z`;

export const REEL_SHAPE = reelShape(REEL_RADIUS - EDGE);
export const PIERCED_REEL_SHAPE = [REEL_SHAPE, hole(SPINDLE_HOLE), hole(THREAD_HOLE)].join("");
