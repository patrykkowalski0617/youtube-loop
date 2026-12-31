import { useCallback } from "react";
import { NOTES_SHARP, type SharpNoteName } from "#data";
import {
  type GeneratedShape,
  useFretboardDisplay,
  useFretboardEvents,
} from "#components/GuitarFretboard/hooks";
import type { FretboardCellDisplay } from "../types";

export function useFretboardCellDisplay(
  noteObject: GeneratedShape,
  isInRange: boolean,
): FretboardCellDisplay {
  const { onNoteHover } = useFretboardEvents();
  const { isPlaying, editable: buildActive } = useFretboardDisplay();

  const isShapeCell = noteObject.isShapeNote && isInRange;

  const sharpNoteName = noteObject.sharpNoteName;

  const isEnableCandidate =
    buildActive &&
    isInRange &&
    !noteObject.isShapeNote &&
    (noteObject.isInKeyTonality || noteObject.isAvailableShapeNote);

  const noteChromatic =
    sharpNoteName === null
      ? null
      : NOTES_SHARP.indexOf(sharpNoteName as SharpNoteName);

  const noteId = noteObject.noteId;
  const handleMouseEnter = useCallback(
    () => onNoteHover(noteId),
    [noteId, onNoteHover],
  );
  const handleMouseLeave = useCallback(() => onNoteHover(null), [onNoteHover]);

  return {
    isShapeCell,
    isEnableCandidate,
    isPlaying,
    buildActive,
    sharpNoteName,
    noteChromatic,
    handleMouseEnter,
    handleMouseLeave,
  };
}
