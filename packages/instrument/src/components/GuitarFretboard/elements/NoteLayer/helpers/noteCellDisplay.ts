import type { UnifiedMusicKeysDataKey } from "#data";
import { getEnharmonicNoteName } from "#utils";

import type { GeneratedShape } from "#components/GuitarFretboard/hooks";
import type { CellPaint } from "#components/GuitarFretboard/types";

export interface NoteLayerContext {
  isPlaying: boolean;
  showIntervals: boolean;
  editable: boolean;
  shapeHidden: boolean;
  musicKey: UnifiedMusicKeysDataKey | null;
}

export interface NoteCellState {
  paint: CellPaint | null;
  isInRange: boolean;
  isActive: boolean;
  isHovered: boolean;
  isVisibleString: boolean;
  isHiddenFingering: boolean;
  isPlayableChordCell: boolean;
}

export interface NoteCellDisplay {
  noteLabel: string | null;
  ghostLabel: string | null;
  isGhostNote: boolean;
  isGhostAvoidNote: boolean;
  isNoteLabelRendered: boolean;
  isNoteLabelVisible: boolean;
  isAvoidNote: boolean;
  isActiveNonShapeNote: boolean;
  isActiveNote: boolean;
  isShapeCell: boolean;
  isKeyTonalityCell: boolean;
  isBorderCell: boolean;
  isNoteVisible: boolean;
  isRendered: boolean;
}

export const noteCellDisplay = (
  noteObject: GeneratedShape,
  context: NoteLayerContext,
  state: NoteCellState,
): NoteCellDisplay => {
  const { isInRange } = state;

  const isShapeCell = noteObject.isShapeNote && isInRange;
  const isKeyTonalityCell = noteObject.isInKeyTonality && isInRange;

  const isEnableCandidate =
    context.editable &&
    isInRange &&
    !noteObject.isShapeNote &&
    (noteObject.isInKeyTonality || noteObject.isAvailableShapeNote);
  const isBorderCell = isEnableCandidate && !noteObject.isInKeyTonality;

  const isActiveNote = state.isActive;

  const noteName = context.musicKey
    ? getEnharmonicNoteName(noteObject, context.musicKey)
    : null;

  const isNoteVisible =
    isShapeCell && !state.isHiddenFingering && !context.shapeHidden;

  const isMarkedNote = state.paint !== null;

  const noteLabel =
    context.showIntervals && noteObject.intervalName && !isActiveNote
      ? noteObject.intervalName
      : noteName;

  const isGhostNote =
    isKeyTonalityCell &&
    state.isVisibleString &&
    !isNoteVisible &&
    !isActiveNote;

  const isNoteLabelVisible = isNoteVisible || isActiveNote;

  const ghostLabel = context.showIntervals
    ? noteObject.keyIntervalName
    : noteName;

  const shown = {
    noteLabel,
    ghostLabel: isGhostNote ? ghostLabel : null,
    isGhostNote,
    isGhostAvoidNote: isGhostNote && noteObject.isAvoidNote,
    isNoteLabelRendered:
      noteLabel !== null &&
      !isGhostNote &&
      (isNoteLabelVisible || isMarkedNote),
    isNoteLabelVisible,
    isAvoidNote: noteObject.isAvoidNote && isShapeCell,
    isActiveNonShapeNote: isActiveNote && !isShapeCell,
    isActiveNote,
    isShapeCell,
    isKeyTonalityCell,
    isBorderCell,
    isNoteVisible,
    isRendered:
      isNoteVisible ||
      isActiveNote ||
      isMarkedNote ||
      (state.isVisibleString && (isKeyTonalityCell || isBorderCell)),
  };

  const hasCapsule =
    shown.ghostLabel !== null ||
    (shown.isNoteLabelRendered && shown.isNoteLabelVisible);
  if (!state.isHovered || hasCapsule) return shown;

  return {
    ...shown,
    noteLabel: noteName ?? noteObject.sharpNoteName,
    isNoteLabelRendered: true,
    isNoteLabelVisible: true,
    isRendered: true,
  };
};
