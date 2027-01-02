import { type FlatNoteName, NOTES_FLAT, NOTES_SHARP, type SharpNoteName } from "#data";

import { itemAt } from "./itemAt";

export type NoteId = `${SharpNoteName}-${number}`;
export interface NoteObject {
  sharpNoteName: SharpNoteName;
  flatNoteName: FlatNoteName;
  octaveNumber: number;
  isEnharmonic: boolean;
  noteId: NoteId;
}

export const getNotes = ({
  firstNote = "C",
  firstOctave = 0,
  length = 12,
}: {
  firstNote?: SharpNoteName | FlatNoteName;
  firstOctave?: number;
  length?: number;
}): NoteObject[] => {
  const startIndex = (NOTES_SHARP as readonly string[]).includes(firstNote)
    ? (NOTES_SHARP as readonly string[]).indexOf(firstNote)
    : (NOTES_FLAT as readonly string[]).indexOf(firstNote);

  if (startIndex === -1) {
    throw new Error(`Note "${firstNote}" is not a valid noteObject.`);
  }

  return Array.from({ length }, (_, i) => {
    const totalIndex = startIndex + i;
    const noteIndex = totalIndex % 12;
    const octaveOffset = Math.floor(totalIndex / 12);

    const sharpNoteName = itemAt(NOTES_SHARP, noteIndex);
    const flatNoteName = itemAt(NOTES_FLAT, noteIndex);
    const octaveNumber = firstOctave + octaveOffset;
    const isEnharmonic = flatNoteName !== sharpNoteName;
    const noteId: NoteId = `${sharpNoteName}-${octaveNumber}`;

    return {
      sharpNoteName,
      flatNoteName,
      octaveNumber,
      isEnharmonic,
      noteId,
    };
  });
};
