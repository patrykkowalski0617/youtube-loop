import type { NoteId, ShapeSelectionKeys } from "#utils";

export interface PianoState extends ShapeSelectionKeys {
  customShapePitchClasses?: number[] | null;
}

export interface PianoProps {
  state: PianoState;
  firstNoteId?: NoteId;
  numberOfKeys?: number;
  showIntervals?: boolean;
  showCandidates?: boolean;
}

export interface PianoKeyModel {
  noteId: NoteId;
  keyName: string;
  isWhite: boolean;
  isChordNote: boolean;
  label: string | null;
  isShapeNote: boolean;
  isKeyNote: boolean;
  isAvoidNote: boolean;
  isCandidate: boolean;
}
