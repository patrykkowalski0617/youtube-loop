import { memo } from "react";

import { NoteLabel } from "#components/ui/NoteLabel";

import type { PianoKeyModel } from "../../types";

import * as S from "./parts";

function PianoKeyInner({ model }: { model: PianoKeyModel }) {
  const {
    noteId,
    keyName,
    isWhite,
    isChordNote,
    label,
    isShapeNote,
    isKeyNote,
    isAvoidNote,
    isCandidate,
  } = model;
  const isGhost = !isShapeNote && isKeyNote;

  return (
    <S.KeyWrapper
      $isWhite={isWhite}
      $keyName={keyName}
      data-note={noteId}
      data-chord={isChordNote || undefined}
    >
      <S.Key $isWhite={isWhite} $keyName={keyName} />
      {isChordNote && <S.Marker $isWhite={isWhite} />}
      {(label !== null || isCandidate) && (
        <S.Chip
          $isWhite={isWhite}
          $isKeyNote={isKeyNote}
          $isAvoidNote={isAvoidNote}
          $isGhost={isGhost}
          $isCandidate={isCandidate}
        >
          {label !== null && (
            <NoteLabel
              isVisible
              variant="fretboard"
              noteLabel={label}
              isGhostNote={isGhost}
              isAvoidNote={isAvoidNote}
            />
          )}
        </S.Chip>
      )}
    </S.KeyWrapper>
  );
}

const arePropsEqual = (
  prev: { model: PianoKeyModel },
  next: { model: PianoKeyModel },
): boolean =>
  (Object.keys(next.model) as (keyof PianoKeyModel)[]).every(
    (field) => prev.model[field] === next.model[field],
  );

export const PianoKey = memo(PianoKeyInner, arePropsEqual);
