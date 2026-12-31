import type { GeneratedShape } from "./generateShapeGrid";

export const duplicateShapeNoteIds = (
  grid: GeneratedShape[][],
  startFret: number,
  endFret: number,
): string[] => {
  const seen = new Set<string>();
  const duplicates: string[] = [];
  for (const note of grid.flat()) {
    const fret = note.coordinate[1];
    if (!note.isShapeNote || fret < startFret || fret > endFret) continue;
    if (seen.has(note.noteId)) {
      if (!duplicates.includes(note.noteId)) duplicates.push(note.noteId);
    } else {
      seen.add(note.noteId);
    }
  }
  return duplicates;
};
