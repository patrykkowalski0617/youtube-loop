import { memo } from "react";

import type { SegmentRange } from "#types";
import type { Paint } from "#components/GuitarFretboard/types";
import type { GeneratedShape } from "#components/GuitarFretboard/hooks";
import * as S from "../parts";

import { getFretboardCellFlags } from "../../FretboardRow/helpers/getFretboardCellFlags";
import { type NoteLayerContext } from "../helpers";
import * as C from "../../FretboardCell/parts";
import { NoteCell } from "./NoteCell";

interface NoteRowCellsProps {
  rowNotes: GeneratedShape[];
  stringIndex: number;
  isVisibleString: boolean;
  context: NoteLayerContext;
  paint: Paint;
  bufferPaint: Paint;
  range: SegmentRange;
  activeNoteIds: ReadonlySet<string>;
  hoverNoteId: string | null;
  playableChordCellKeys: ReadonlySet<string>;
  duplicateNoteId: string | null;
  hiddenFingeringKeys: ReadonlySet<string>;
}

function NoteRowCellsInner({
  rowNotes,
  stringIndex,
  isVisibleString,
  context,
  paint,
  bufferPaint,
  range,
  activeNoteIds,
  hoverNoteId,
  playableChordCellKeys,
  duplicateNoteId,
  hiddenFingeringKeys,
}: NoteRowCellsProps) {
  return (
    <S.NoteRow>
      {rowNotes.map((noteObject, fretIndex) => {
        const cellKey = `${stringIndex}-${fretIndex}`;

        const isInRange = fretIndex >= range.start && fretIndex < range.end;

        const isHovered = noteObject.noteId === hoverNoteId;

        if (context.isPlaying && !isInRange && !isHovered)
          return (
            <C.FretWrapper
              key={cellKey}
              data-note-cell={cellKey}
              $isTargetInteractive={false}
            />
          );

        const {
          isPlayableChordCell,
          isDuplicateNoteId,
          isHiddenFingering,
        } = getFretboardCellFlags({
          noteObject,
          stringIndex,
          fretIndex,
          range,
          playableChordCellKeys,
          duplicateNoteId,
          hiddenFingeringKeys,
        });

        return (
          <NoteCell
            key={cellKey}
            noteObject={noteObject}
            context={context}
            isVisibleString={isVisibleString}
            isDuplicateNoteId={isDuplicateNoteId}
            isHiddenFingering={isHiddenFingering}
            isPlayableChordCell={isPlayableChordCell}
            paint={paint.get(cellKey) ?? null}
            bufferPaint={bufferPaint.get(cellKey) ?? null}
            isInRange={isInRange}
            isActive={activeNoteIds.has(noteObject.noteId)}
            isHovered={isHovered}
          />
        );
      })}
    </S.NoteRow>
  );
}

export const NoteRowCells = memo(NoteRowCellsInner);
