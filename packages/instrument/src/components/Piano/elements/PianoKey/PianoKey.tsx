import { memo } from "react";

import { NoteLabel } from "#components/ui/NoteLabel";

import type { PianoEvents, PianoKeyModel } from "../../types";
import { usePianoKeyPress } from "./usePianoKeyPress";

import * as S from "./parts";

interface PianoKeyProps {
  model: PianoKeyModel;
  events: PianoEvents | null;
}

function PianoKeyInner({ model, events }: PianoKeyProps) {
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
    paint,
  } = model;
  const isGhost = !isShapeNote && (isKeyNote || paint !== null);
  const press = usePianoKeyPress(model, events);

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
          $isPressable={events !== null}
          {...press}
        >
          {label !== null && (
            <NoteLabel
              isVisible
              variant="fretboard"
              noteLabel={label}
              isGhostNote={isGhost}
              isAvoidNote={isAvoidNote}
              paint={paint}
            />
          )}
        </S.Chip>
      )}
    </S.KeyWrapper>
  );
}

const arePropsEqual = (prev: PianoKeyProps, next: PianoKeyProps): boolean =>
  prev.events === next.events &&
  (Object.keys(next.model) as (keyof PianoKeyModel)[]).every(
    (field) => prev.model[field] === next.model[field],
  );

export const PianoKey = memo(PianoKeyInner, arePropsEqual);
