import type { CellPaint } from "#components/GuitarFretboard/types";
import type { SharpNoteName } from "#data";
import type { NoteId, ShapeSelectionKeys, TargetChoice } from "#utils";

/** @internal */
export interface PianoState extends ShapeSelectionKeys {
  customShapePitchClasses?: number[] | null;
}

interface PianoNote {
  noteId: NoteId;
  sharpNoteName: SharpNoteName;
  pitchClass: number;
}

export interface PianoEvents {
  onNoteToggle: (note: PianoNote, action: "enable" | "disable") => void;
  onTargetToggle: (note: PianoNote) => void;
}

export interface PianoProps {
  state: PianoState;
  firstNoteId?: NoteId;
  numberOfKeys?: number;
  showIntervals?: boolean;
  showCandidates?: boolean;
  targetNoteIndices?: TargetChoice;
  targetState?: PianoState;
  noteEditing?: boolean;
  events?: PianoEvents | undefined;
  hoverNoteId?: string | null;
  onNoteHover?: (noteId: string | null) => void;
}

export interface PianoKeyModel {
  noteId: NoteId;
  keyName: SharpNoteName;
  pitchClass: number;
  isWhite: boolean;
  isChordNote: boolean;
  label: string | null;
  isShapeNote: boolean;
  isKeyNote: boolean;
  isAvoidNote: boolean;
  isCandidate: boolean;
  paint: CellPaint | null;
  noteName: string;
}
