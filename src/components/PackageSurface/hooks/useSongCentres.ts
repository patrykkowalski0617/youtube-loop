import { useMemo } from "react";

import { type CentreSpan, type FretPoint, tableGrid } from "@/core";
import { usePlayerStore } from "@/hooks";
import { songCentres } from "../helpers";

export function useSongCentres(points: FretPoint[]): CentreSpan[] {
  const grid = usePlayerStore((s) => s.settings.grid);
  const rowStarts = usePlayerStore((s) => s.rowStarts);
  return useMemo(
    () => songCentres(points, tableGrid(grid, points), rowStarts),
    [points, grid, rowStarts],
  );
}
