import { memo } from "react";

import type { CellPaint } from "#components/GuitarFretboard/types";

import { NoteLabel } from "#components/ui/NoteLabel";
import { PitchRing } from "#components/ui/PitchRing";

import { combinePaint } from "#components/GuitarFretboard/helpers/combinePaint";
import { sameShapeCell } from "#components/GuitarFretboard/helpers/generateShapeGrid";
import type { GeneratedShape } from "#components/GuitarFretboard/hooks";
import * as C from "../../FretboardCell/parts";
import * as S from "../parts";
import { noteCellDisplay, type NoteLayerContext } from "../helpers";

interface NoteCellProps {
  noteObject: GeneratedShape;
  context: NoteLayerContext;
  isVisibleString: boolean;
  isDuplicateNoteId: boolean;
  isHiddenFingering: boolean;
  isPlayableChordCell: boolean;
  paint: CellPaint | null;
  bufferPaint: CellPaint | null;
  isInRange: boolean;
  isActive: boolean;
  isHovered: boolean;
}

function NoteCellInner({
  noteObject,
  context,
  isVisibleString,
  isDuplicateNoteId,
  isHiddenFingering,
  isPlayableChordCell,
  paint,
  bufferPaint,
  isInRange,
  isActive,
  isHovered,
}: NoteCellProps) {
  const shownPaint = combinePaint(paint, bufferPaint);
  const {
    noteLabel,
    ghostLabel,
    isGhostAvoidNote,
    isNoteLabelRendered,
    isNoteLabelVisible,
    isAvoidNote,
    isActiveNonShapeNote,
    isKeyTonalityCell,
    isBorderCell,
    isRendered,
  } = noteCellDisplay(noteObject, context, {
    paint: shownPaint,
    isInRange,
    isActive,
    isHovered,
    isVisibleString,
    isHiddenFingering,
    isPlayableChordCell,
  });

  const [stringIndex, fretIndex] = noteObject.coordinate;
  const cellKey = `${stringIndex}-${fretIndex}`;

  if (!isRendered)
    return (
      <C.FretWrapper data-note-cell={cellKey} $isTargetInteractive={false} />
    );

  return (
    <C.FretWrapper data-note-cell={cellKey} $isTargetInteractive={false}>
      <S.NoteFret
        $isVisibleString={isVisibleString}
        $isInKeyTonality={isKeyTonalityCell}
        $isBorderCell={isBorderCell && isVisibleString}
        $isAvoidNote={isGhostAvoidNote}
        $masksString={ghostLabel !== null}
      >
        {ghostLabel && (
          <NoteLabel
            isVisible
            variant="fretboard"
            noteLabel={ghostLabel}
            isGhostNote
            isAvoidNote={isGhostAvoidNote}
            paint={shownPaint}
            isStill={context.shapeHidden}
          />
        )}
        {isNoteLabelRendered && noteLabel && (
          <NoteLabel
            isVisible={isNoteLabelVisible}
            variant="fretboard"
            noteLabel={noteLabel}
            paint={shownPaint}
            isDuplicateNoteId={isDuplicateNoteId}
            isAvoidNote={isAvoidNote}
            isActiveNonShapeNote={isActiveNonShapeNote}
            isStill={context.shapeHidden}
          />
        )}
        {isHovered && <PitchRing />}
      </S.NoteFret>
    </C.FretWrapper>
  );
}

const arePropsEqual = (prev: NoteCellProps, next: NoteCellProps): boolean =>
  prev.context === next.context &&
  prev.isVisibleString === next.isVisibleString &&
  prev.isDuplicateNoteId === next.isDuplicateNoteId &&
  prev.isHiddenFingering === next.isHiddenFingering &&
  prev.isPlayableChordCell === next.isPlayableChordCell &&
  prev.paint === next.paint &&
  prev.bufferPaint === next.bufferPaint &&
  prev.isInRange === next.isInRange &&
  prev.isActive === next.isActive &&
  prev.isHovered === next.isHovered &&
  sameShapeCell(prev.noteObject, next.noteObject);

export const NoteCell = memo(NoteCellInner, arePropsEqual);
