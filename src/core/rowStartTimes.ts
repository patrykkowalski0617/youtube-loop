import { barRows, chordBars } from "./barTable";
import { type BeatGrid, type FretPoint } from "./types";

export function rowStartTimes(grid: BeatGrid, points: FretPoint[], chosen: number[]): number[] {
  if (!chosen.length) return grid.heard?.rows ?? [];
  const rows = barRows(grid, chordBars(grid, points), "auto", chosen);
  return rows.flatMap(([opening]) => opening?.start ?? []);
}
