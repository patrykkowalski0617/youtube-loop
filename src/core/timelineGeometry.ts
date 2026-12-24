import { PERCENT } from "./constants";
import { type Fragment } from "./types";

interface Rect {
  left: number;
  top: number;
  bottom: number;
  width: number;
}

export interface StripBox {
  left: number;
  width: number;
  bottom: number;
}

export function stripBox(bar: Rect, player: Rect): StripBox | null {
  if (bar.width === 0) return null;
  return { left: bar.left - player.left, width: bar.width, bottom: player.bottom - bar.top };
}

export function earliestSelectedPercent(
  fragments: Fragment[],
  selected: string[],
  duration: number,
): number {
  const starts = fragments.filter((f) => selected.includes(f.id)).map((f) => f.start);
  return (Math.min(...starts) / duration) * PERCENT;
}
