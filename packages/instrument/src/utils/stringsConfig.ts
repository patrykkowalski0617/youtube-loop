import type { SharpNoteName } from "#data";

import type { NoteId } from "./getNotes";

interface STRINGS_CONFIG {
  firstNoteSharpNoteName: SharpNoteName;
  firstNoteOctaveNumber: number;
  firstNoteNoteId: NoteId;
}

export const STRINGS_CONFIG = [
  {
    firstNoteSharpNoteName: "E",
    firstNoteOctaveNumber: 4,
    firstNoteNoteId: "E-4",
  },
  {
    firstNoteSharpNoteName: "B",
    firstNoteOctaveNumber: 3,
    firstNoteNoteId: "B-3",
  },
  {
    firstNoteSharpNoteName: "G",
    firstNoteOctaveNumber: 3,
    firstNoteNoteId: "G-3",
  },
  {
    firstNoteSharpNoteName: "D",
    firstNoteOctaveNumber: 3,
    firstNoteNoteId: "D-3",
  },
  {
    firstNoteSharpNoteName: "A",
    firstNoteOctaveNumber: 2,
    firstNoteNoteId: "A-2",
  },
  {
    firstNoteSharpNoteName: "E",
    firstNoteOctaveNumber: 2,
    firstNoteNoteId: "E-2",
  },
] as const;
