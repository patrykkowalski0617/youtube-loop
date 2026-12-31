import { memo, type JSX } from "react";

import type { NoteBufferPayload } from "#components/GuitarFretboard";
import * as C from "../../FretboardCell/parts";
import * as S from "../parts";

interface MarkerBufferProps {
  buffer: NoteBufferPayload;
}

function MarkerBufferInner({ buffer }: MarkerBufferProps): JSX.Element {
  return (
    <S.MarkerOverlay>
      {buffer.grid.map((rowNotes, stringIndex) => (
        <S.NoteRow key={stringIndex}>
          {rowNotes.map((_, fretIndex) => (
            <C.FretWrapper key={fretIndex} $isTargetInteractive={false}>
              {buffer.baseChordKeys.has(`${stringIndex}-${fretIndex}`) && (
                <C.BaseChordMarker />
              )}
            </C.FretWrapper>
          ))}
        </S.NoteRow>
      ))}
    </S.MarkerOverlay>
  );
}

export const MarkerBuffer = memo(MarkerBufferInner);
