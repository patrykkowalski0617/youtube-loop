export interface ScreenRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface GenieFrame {
  offset: number;
  transform: string;
  clipPath: string;
  opacity: number;
}

const FRAME_COUNT = 30;
const ROW_COUNT = 12;
const BEND_END = 0.55;
const SLIDE_START = 0.2;
const FADE_START = 0.82;
const PERCENT = 100;

const clamp = (value: number): number => Math.min(1, Math.max(0, value));
const smooth = (value: number): number => value * value * (3 - 2 * value);
const mix = (from: number, to: number, share: number): number => from + (to - from) * share;
const span = (progress: number, start: number, end: number): number =>
  smooth(clamp((progress - start) / (end - start)));

function genieFrame(from: ScreenRect, to: ScreenRect, progress: number): GenieFrame {
  const bend = span(progress, 0, BEND_END);
  const slide = span(progress, SLIDE_START, 1);
  const goal = to.top + to.height / 2;
  const top = mix(from.top, goal, slide);
  const bottom = mix(from.top + from.height, goal, bend);
  const rows = Array.from({ length: ROW_COUNT + 1 }, (_, row) => {
    const share = row / ROW_COUNT;
    const pull = smooth(clamp((mix(top, bottom, share) - from.top) / (goal - from.top))) * bend;
    return {
      share,
      left: mix(from.left, to.left, pull),
      right: mix(from.left + from.width, to.left + to.width, pull),
    };
  });
  const left = Math.min(...rows.map((row) => row.left));
  const width = Math.max(1, Math.max(...rows.map((row) => row.right)) - left);
  const height = Math.max(1, bottom - top);
  const point = (x: number, share: number): string =>
    `${(((x - left) / width) * PERCENT).toFixed(2)}% ${(share * PERCENT).toFixed(2)}%`;
  const outline = [
    ...rows.map((row) => point(row.left, row.share)),
    ...[...rows].reverse().map((row) => point(row.right, row.share)),
  ];
  return {
    offset: progress,
    transform: `translate(${left - from.left}px, ${top - from.top}px) scale(${width / from.width}, ${height / from.height})`,
    clipPath: `polygon(${outline.join(", ")})`,
    opacity: 1 - span(progress, FADE_START, 1),
  };
}

export function genieFrames(from: ScreenRect, to: ScreenRect): GenieFrame[] {
  if (from.width <= 0 || from.height <= 0) return [];
  return Array.from({ length: FRAME_COUNT + 1 }, (_, index) =>
    genieFrame(from, to, index / FRAME_COUNT),
  );
}
