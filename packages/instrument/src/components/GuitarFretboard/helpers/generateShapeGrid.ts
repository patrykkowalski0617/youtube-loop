import { type FretboardCoordinate, NOTES_SHARP } from "#data";
import {
  createNoteClassifier,
  getNotes,
  type NoteClassification,
  type NoteClassifierParams,
  type NoteObject,
} from "#utils";

import { numberOfFrets, STRINGS_CONFIG } from "../constants";

export interface GeneratedShape extends NoteObject, NoteClassification {
  coordinate: FretboardCoordinate;
}

interface BaseCell extends NoteObject {
  coordinate: FretboardCoordinate;
  noteChromatic: number;
}

const baseGrid: BaseCell[][] = STRINGS_CONFIG.map(
  ({ firstNoteSharpNoteName, firstNoteOctaveNumber }, stringIndex) =>
    getNotes({
      firstNote: firstNoteSharpNoteName,
      firstOctave: firstNoteOctaveNumber,
      length: numberOfFrets,
    }).map((note, fretIndex) => ({
      ...note,
      coordinate: [stringIndex, fretIndex] as FretboardCoordinate,
      noteChromatic: NOTES_SHARP.indexOf(
        note.sharpNoteName as (typeof NOTES_SHARP)[number],
      ),
    })),
);

export const emptyShapeGrid = (): GeneratedShape[][] =>
  baseGrid.map((row) =>
    row.map(({ noteChromatic: _noteChromatic, coordinate, ...note }) => ({
      ...note,
      isShapeNote: false,
      isAvoidNote: false,
      intervalName: null,
      keyIntervalName: null,
      isInKeyTonality: false,
      isAvailableShapeNote: false,
      coordinate,
    })),
  );

export const generateShapeGrid = (
  params: NoteClassifierParams,
): GeneratedShape[][] => {
  const classify = createNoteClassifier(params);

  return baseGrid.map((row) =>
    row.map(({ noteChromatic, coordinate, ...note }) => ({
      ...note,
      ...classify(noteChromatic),
      coordinate,
    })),
  );
};

export const sameShapeCell = (a: GeneratedShape, b: GeneratedShape): boolean =>
  a.noteId === b.noteId &&
  a.isShapeNote === b.isShapeNote &&
  a.isAvoidNote === b.isAvoidNote &&
  a.intervalName === b.intervalName &&
  a.keyIntervalName === b.keyIntervalName &&
  a.isInKeyTonality === b.isInKeyTonality &&
  a.isAvailableShapeNote === b.isAvailableShapeNote;
