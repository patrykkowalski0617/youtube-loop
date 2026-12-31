import { type JSX } from "react";
import type { CellPaint } from "#components/GuitarFretboard/types";
import { toneColor } from "../tokens";
import * as S from "./parts";
import { splitTones } from "./helpers";

export type Variant = "fretboard" | "piano";
interface NoteLabelProps {
  isVisible?: boolean;
  variant: Variant;
  noteLabel: string;
  paint?: CellPaint | null;
  isDuplicateNoteId?: boolean;
  isAvoidNote?: boolean;
  isActiveNonShapeNote?: boolean;
  isGhostNote?: boolean;
  isPlaying?: boolean;
  isStill?: boolean;
}

export function NoteLabel({
  isVisible = false,
  variant,
  noteLabel,
  paint,
  isDuplicateNoteId,
  isAvoidNote,
  isActiveNonShapeNote,
  isGhostNote,
  isPlaying,
  isStill,
}: NoteLabelProps): JSX.Element {
  const split = paint ? splitTones(paint) : null;
  const roleColor = paint?.role ? toneColor[paint.role] : undefined;
  const hasOwnShadow = paint?.tone !== "target" && paint?.tone !== "start";

  return (
    <S.NoteWrapper
      $topColor={split?.topColor}
      $bottomColor={split?.bottomColor}
      $tone={paint?.tone}
      $roleColor={roleColor}
      $isPlaying={isPlaying}
      $isStill={isStill}
    >
      <S.Note
        $hasOwnShadow={hasOwnShadow}
        $roleColor={roleColor}
        $isVisible={isVisible}
        $variant={variant}
        $isAvoidNote={isAvoidNote}
        $isActiveNonShapeNote={isActiveNonShapeNote}
        $isGhostNote={isGhostNote}
      >
        {noteLabel}
      </S.Note>
      {split?.arrow && (
        <S.LeadArrow
          $color={split.arrow.color}
          $pointsUp={split.arrow.pointsUp}
        />
      )}
      {isDuplicateNoteId && isVisible && (
        <S.WarningMark message="This note appears twice in the shape.">
          !
        </S.WarningMark>
      )}
    </S.NoteWrapper>
  );
}
