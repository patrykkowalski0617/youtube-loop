import { memo, type ReactNode } from "react";

import {
  useFretboardDisplay,
  useFretboardEvents,
} from "#components/GuitarFretboard/hooks";

import { sameShapeCell } from "../../helpers/generateShapeGrid";

import type { GeneratedShape } from "../../hooks";
import * as S from "./parts";

import { useFretboardCellDisplay, useFretboardCellInteraction } from "./hooks";

import type { FretboardCellProps } from "./types";

function InteractiveFretboardCell({
  noteObject,
  isInRange,
  children,
}: {
  noteObject: GeneratedShape;
  isInRange: boolean;
  children: ReactNode;
}) {
  const display = useFretboardCellDisplay(noteObject, isInRange);
  const {
    handleClick,
    handleContextMenu,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel,
    isCellInteractive,
  } = useFretboardCellInteraction(noteObject, display);

  return (
    <S.FretWrapper
      onMouseEnter={display.handleMouseEnter}
      onMouseLeave={display.handleMouseLeave}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      $isTargetInteractive={isCellInteractive}
    >
      {children}
    </S.FretWrapper>
  );
}

function PlayingFretboardCell({
  noteId,
  children,
}: {
  noteId: string;
  children: ReactNode;
}) {
  const { onNoteHover } = useFretboardEvents();
  return (
    <S.FretWrapper
      onMouseEnter={() => onNoteHover(noteId)}
      onMouseLeave={() => onNoteHover(null)}
      $isTargetInteractive={false}
    >
      {children}
    </S.FretWrapper>
  );
}

function FretboardCellInner({
  noteObject,
  isVisibleString,
  isInRange,
}: FretboardCellProps) {
  const { isPlaying } = useFretboardDisplay();

  const [stringIndex, fretIndex] = noteObject.coordinate;
  const isNutCell = stringIndex === 0 && fretIndex === 0;

  const content = (
    <>
      {isNutCell && <S.Nut />}
      <S.Fret
        data-fret={fretIndex}
        $isVisibleString={isVisibleString}
        $isInKeyTonality={false}
        $isBorderCell={false}
      />
    </>
  );

  if (isPlaying) {
    return (
      <PlayingFretboardCell noteId={noteObject.noteId}>
        {content}
      </PlayingFretboardCell>
    );
  }

  return (
    <InteractiveFretboardCell noteObject={noteObject} isInRange={isInRange}>
      {content}
    </InteractiveFretboardCell>
  );
}

const arePropsEqual = (
  prev: FretboardCellProps,
  next: FretboardCellProps,
): boolean =>
  prev.isVisibleString === next.isVisibleString &&
  prev.isInRange === next.isInRange &&
  sameShapeCell(prev.noteObject, next.noteObject);

export const FretboardCell = memo(FretboardCellInner, arePropsEqual);
