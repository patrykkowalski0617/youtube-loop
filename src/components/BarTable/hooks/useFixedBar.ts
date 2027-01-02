import { useMemo } from "react";

import {
  type ChordChoices,
  shortChordName,
  songKeyAt,
  useSongCentres,
} from "@/components/PackageSurface";
import {
  type BarPart,
  type BeatGrid,
  centreAt,
  chordsInBar,
  type FretPoint,
  isCorrected,
  similarBars,
} from "@/core";
import { barChordChoices } from "../helpers";

import { useShapeFix } from "./useShapeFix";

export const NO_BARS: number[] = [];
const NO_POINTS: FretPoint[] = [];
const NO_CHOICES: ChordChoices = { inKey: [], alsoUsed: [], alsoLikely: [], others: [] };

interface FixedBar {
  grid: BeatGrid | null;
  points: FretPoint[];
  origin: FretPoint[];
  target: number | null;
  part: BarPart;
}

export function useFixedBar({ grid, points, origin, target, part }: FixedBar) {
  const centres = useSongCentres(points);
  const time = grid?.downbeats[target ?? 0] ?? 0;
  const songKey = songKeyAt(centres, time);
  const similar = useMemo(
    () =>
      grid && target !== null ? similarBars(grid, origin, target, part, isCorrected) : NO_BARS,
    [grid, origin, target, part],
  );
  const chordsIn = (list: FretPoint[]): FretPoint[] =>
    grid && target !== null ? chordsInBar(grid, list, target, part) : NO_POINTS;
  const nameIn = (list: FretPoint[]): string =>
    chordsIn(list)
      .map(({ state }) => shortChordName(state, songKey))
      .join(" ");
  const shapes = useShapeFix(points, chordsIn(points)[0], centres);
  const present = nameIn(points);
  const before = nameIn(origin);
  const choices = useMemo(
    () =>
      grid && target !== null && songKey
        ? barChordChoices({ grid, points, bar: target, part, songKey })
        : NO_CHOICES,
    [grid, points, target, part, songKey],
  );
  return {
    centre: centreAt(centres, time)?.centre ?? null,
    similar,
    present,
    before,
    shapes,
    choices,
  };
}
