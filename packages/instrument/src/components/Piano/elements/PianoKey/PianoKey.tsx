import { memo } from "react";

import { NoteLabel } from "#components/ui/NoteLabel";
import { PitchRing } from "#components/ui/PitchRing";
import type { PianoEvents, PianoKeyModel } from "../../types";

import { usePianoKeyPress } from "./hooks/usePianoKeyPress";
import * as S from "./parts";

interface PianoKeyProps {
  model: PianoKeyModel;
  events: PianoEvents | null;
  isHovered: boolean;
  onHover: ((noteId: string | null) => void) | undefined;
}

function PianoKeyInner({ model, events, isHovered, onHover }: PianoKeyProps) {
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
    noteName,
  } = model;
  const shownLabel = label ?? (isHovered ? noteName : null);
  const isGhost = !isShapeNote && (isKeyNote || paint !== null);
  const press = usePianoKeyPress(model, events);

  return (
    <S.KeyWrapper
      $isWhite={isWhite}
      $keyName={keyName}
      data-note={noteId}
      data-chord={isChordNote || undefined}
      onPointerEnter={() => onHover?.(noteId)}
      onPointerLeave={() => onHover?.(null)}
    >
      <S.Key $isWhite={isWhite} $keyName={keyName} />
      {isChordNote && <S.Marker $isWhite={isWhite} />}
      {(shownLabel !== null || isCandidate) && (
        <S.Chip
          $isWhite={isWhite}
          $isKeyNote={isKeyNote}
          $isAvoidNote={isAvoidNote}
          $isGhost={isGhost}
          $isCandidate={isCandidate}
          $isPressable={events !== null}
          {...press}
        >
          {shownLabel !== null && (
            <NoteLabel
              isVisible
              variant="fretboard"
              noteLabel={shownLabel}
              isGhostNote={isGhost}
              isAvoidNote={isAvoidNote}
              paint={paint}
            />
          )}
          {isHovered && <PitchRing />}
        </S.Chip>
      )}
    </S.KeyWrapper>
  );
}

const arePropsEqual = (prev: PianoKeyProps, next: PianoKeyProps): boolean =>
  prev.events === next.events &&
  prev.isHovered === next.isHovered &&
  prev.onHover === next.onHover &&
  (Object.keys(next.model) as (keyof PianoKeyModel)[]).every(
    (field) => prev.model[field] === next.model[field],
  );

export const PianoKey = memo(PianoKeyInner, arePropsEqual);
