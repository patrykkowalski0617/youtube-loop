import type { FretboardCoordinate } from "#data";
import type { GeneratedShape } from "./generateShapeGrid";

const coordinateKey = (coordinate: FretboardCoordinate): string =>
  `${coordinate[0]}-${coordinate[1]}`;

export const hiddenFingeringCoordinateKeys = (
  grid: GeneratedShape[][],
  startFret: number,
  endFret: number,
  visibleStrings: readonly number[],
  variant: number,
): Set<string> => {
  const stringSet = new Set(visibleStrings);
  const coordinatesByNoteId = new Map<string, FretboardCoordinate[]>();
  const hidden = new Set<string>();

  for (const note of grid.flat()) {
    if (!note.isShapeNote) continue;

    const [stringIndex, fret] = note.coordinate;
    if (fret < startFret || fret > endFret || !stringSet.has(stringIndex))
      continue;

    const existing = coordinatesByNoteId.get(note.noteId);
    if (existing) existing.push(note.coordinate);
    else coordinatesByNoteId.set(note.noteId, [note.coordinate]);
  }

  for (const coordinates of coordinatesByNoteId.values()) {
    if (coordinates.length <= 1) continue;
    const keptIndex = Math.min(variant, coordinates.length - 1);
    coordinates.forEach((coordinate, index) => {
      if (index !== keptIndex) hidden.add(coordinateKey(coordinate));
    });
  }

  return hidden;
};
