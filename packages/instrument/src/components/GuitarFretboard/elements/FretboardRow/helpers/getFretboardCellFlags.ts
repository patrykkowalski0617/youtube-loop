import type { SegmentRange } from "#types";
import type { GeneratedShape } from "#components/GuitarFretboard/hooks";

interface FretboardCellFlagsParams {
  noteObject: GeneratedShape;
  stringIndex: number;
  fretIndex: number;
  range: SegmentRange;
  playableChordCellKeys: ReadonlySet<string>;
  duplicateNoteId: string | null;
  hiddenFingeringKeys: ReadonlySet<string>;
}

export interface FretboardCellFlags {
  isPlayableChordCell: boolean;
  isDuplicateNoteId: boolean;
  isHiddenFingering: boolean;
}

export const getFretboardCellFlags = ({
  noteObject,
  stringIndex,
  fretIndex,
  range,
  playableChordCellKeys,
  duplicateNoteId,
  hiddenFingeringKeys,
}: FretboardCellFlagsParams): FretboardCellFlags => {
  const isInRange = fretIndex >= range.start && fretIndex < range.end;
  const isShapeCell = noteObject.isShapeNote && isInRange;

  const cellKey = `${stringIndex}-${fretIndex}`;
  const isPlayableChordCell = playableChordCellKeys.has(cellKey);
  const isHiddenFingering = isShapeCell && hiddenFingeringKeys.has(cellKey);

  const isDuplicateNoteId =
    isShapeCell && noteObject.noteId === duplicateNoteId;

  return {
    isPlayableChordCell,
    isDuplicateNoteId,
    isHiddenFingering,
  };
};
