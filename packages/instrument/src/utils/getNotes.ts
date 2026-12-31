import {
  NOTES_FLAT,
  NOTES_SHARP,
  type FlatNoteName,
  type SharpNoteName,
} from "#data";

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
  const startIndex =
    (NOTES_SHARP as readonly string[]).indexOf(firstNote) !== -1
      ? (NOTES_SHARP as readonly string[]).indexOf(firstNote)
      : (NOTES_FLAT as readonly string[]).indexOf(firstNote);

  if (startIndex === -1) {
    throw new Error(`Note "${firstNote}" is not a valid noteObject.`);
  }

  return Array.from({ length }, (_, i) => {
    const totalIndex = startIndex + i;
    const noteIndex = totalIndex % 12;
    const octaveOffset = Math.floor(totalIndex / 12);

    const sharpNoteName = NOTES_SHARP[noteIndex] as SharpNoteName;
    const flatNoteName = NOTES_FLAT[noteIndex] as FlatNoteName;
    const octaveNumber = firstOctave + octaveOffset;
    const isEnharmonic = flatNoteName !== sharpNoteName;
    const noteId = `${sharpNoteName}-${octaveNumber}` as NoteId;

    return {
      sharpNoteName,
      flatNoteName,
      octaveNumber,
      isEnharmonic,
      noteId,
    };
  });
};
