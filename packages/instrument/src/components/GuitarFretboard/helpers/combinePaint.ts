import type { CellPaint, Paint } from "../types";

export const NO_PAINT: Paint = new Map();

export const combinePaint = (
  live: CellPaint | null,
  buffered: CellPaint | null,
): CellPaint | null => {
  if (!live || !buffered) return live ?? buffered;
  if (live.tone === "start") return { ...live, second: live.second ?? buffered.tone };
  return live.tone === "target" ? live : buffered;
};
