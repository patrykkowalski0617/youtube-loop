import type { FretboardPosition } from "#components/GuitarFretboard/types";

interface PositionNav {
  navActive: boolean;
  boxByStart: Map<number, string>;
}

export const getPositionNav = (
  positions: readonly FretboardPosition[],
): PositionNav => ({
  navActive: positions.length > 0,
  boxByStart: new Map(positions.map(({ start, label }) => [start, label])),
});
