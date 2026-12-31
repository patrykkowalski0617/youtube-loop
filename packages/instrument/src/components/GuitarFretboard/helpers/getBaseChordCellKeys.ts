import type { FretboardCoordinate } from "#data";
import type { SegmentRange } from "#types";
import { MIN_FRET_RANGE_SPAN } from "../constants";

interface BaseChordShape {
  coordinates: FretboardCoordinate[];
}

const fitsInRange = (
  { coordinates }: BaseChordShape,
  range: SegmentRange,
): boolean =>
  coordinates.every(([, fret]) => fret >= range.start && fret < range.end);

export const selectBaseChordShapes = <T extends BaseChordShape>(
  shapes: T[],
  range: SegmentRange,
): T[] => {
  const fitting = shapes.filter((shape) => fitsInRange(shape, range));
  const isMinimalRange = range.end - range.start <= MIN_FRET_RANGE_SPAN;

  return isMinimalRange ? fitting.slice(0, 1) : fitting;
};

export const getBaseChordCellKeys = (
  shapes: BaseChordShape[],
  range: SegmentRange,
): Set<string> => {
  const keys = new Set<string>();

  for (const { coordinates } of selectBaseChordShapes(shapes, range))
    for (const [string, fret] of coordinates) keys.add(`${string}-${fret}`);

  return keys;
};
