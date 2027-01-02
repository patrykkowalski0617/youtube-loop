import { type MouseEvent } from "react";

import type { PianoEvents, PianoKeyModel } from "#components/Piano/types";
import { useDoubleTapOrHold } from "#hooks";

export const usePianoKeyPress = (
  { noteId, keyName, pitchClass, isShapeNote }: PianoKeyModel,
  events: PianoEvents | null,
) => {
  const note = { noteId, sharpNoteName: keyName, pitchClass };
  const toggleNote = () => events?.onNoteToggle(note, isShapeNote ? "disable" : "enable");
  const toggleTarget = () => {
    if (isShapeNote) events?.onTargetToggle(note);
  };
  const gesture = useDoubleTapOrHold(toggleTarget, toggleNote);

  if (!events) return {};

  return {
    onClick: gesture.handleClick,
    onContextMenu: (event: MouseEvent) => {
      event.preventDefault();
      toggleNote();
    },
    onTouchStart: gesture.handleTouchStart,
    onTouchMove: gesture.handleTouchMove,
    onTouchEnd: gesture.handleTouchEnd,
    onTouchCancel: gesture.handleTouchCancel,
  };
};
