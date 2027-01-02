import { type MouseEvent, useCallback, useMemo } from "react";

import {
  type GeneratedShape,
  useFretboardDisplay,
  useFretboardEvents,
} from "#components/GuitarFretboard/hooks";
import type { FretboardNote } from "#components/GuitarFretboard/types";
import { useDoubleTapOrHold } from "#hooks";
import type { FretboardCellDisplay, FretboardCellInteraction } from "../types";

export function useFretboardCellInteraction(
  noteObject: GeneratedShape,
  display: FretboardCellDisplay,
): FretboardCellInteraction {
  const { buildActive, isPlaying, sharpNoteName, noteChromatic, isShapeCell, isEnableCandidate } =
    display;
  const { noteEditing } = useFretboardDisplay();
  const { onNotePress, onNoteToggle, onTargetToggle } = useFretboardEvents();

  const { coordinate, noteId } = noteObject;
  const note = useMemo<FretboardNote>(
    () => ({ coordinate, noteId, sharpNoteName, pitchClass: noteChromatic }),
    [coordinate, noteId, sharpNoteName, noteChromatic],
  );

  const isCellInteractive =
    buildActive && !isPlaying && noteEditing && (isShapeCell || isEnableCandidate);

  const handleToggleNote = useCallback(() => {
    if (!isCellInteractive) return;
    onNoteToggle(note, isShapeCell ? "disable" : "enable");
  }, [isCellInteractive, isShapeCell, note, onNoteToggle]);

  const handleToggleTargetNote = useCallback(() => {
    if (!isCellInteractive || !isShapeCell) return;
    onTargetToggle(note);
  }, [isCellInteractive, isShapeCell, note, onTargetToggle]);

  const gesture = useDoubleTapOrHold(handleToggleTargetNote, handleToggleNote);

  const handleContextMenu = useCallback(
    (event: MouseEvent) => {
      if (!isCellInteractive) return;
      event.preventDefault();
      handleToggleNote();
    },
    [isCellInteractive, handleToggleNote],
  );

  const handleClick = useCallback(() => {
    onNotePress(note);
    gesture.handleClick();
  }, [note, onNotePress, gesture]);

  return {
    handleClick,
    handleContextMenu,
    handleTouchStart: gesture.handleTouchStart,
    handleTouchMove: gesture.handleTouchMove,
    handleTouchEnd: gesture.handleTouchEnd,
    handleTouchCancel: gesture.handleTouchCancel,
    isCellInteractive,
  };
}
