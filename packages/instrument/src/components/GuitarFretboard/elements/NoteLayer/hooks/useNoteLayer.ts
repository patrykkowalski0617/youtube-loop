import { useMemo } from "react";

import type { SegmentRange } from "#types";
import {
  useFretboardDisplay,
  useFretboardMarks,
  useFretboardRange,
  useFretboardShape,
} from "#components/GuitarFretboard/hooks";
import type { Paint } from "#components/GuitarFretboard/types";
import { type NoteLayerContext } from "../helpers";

export interface NoteLayerState {
  context: NoteLayerContext;
  paint: Paint;
  range: SegmentRange;
  activeNoteIds: ReadonlySet<string>;
}

export const useNoteLayer = (): NoteLayerState => {
  const { shown: range } = useFretboardRange();
  const { showIntervals, isPlaying, editable, shapeHidden } =
    useFretboardDisplay();
  const { unifiedMusicKeysDataKey: musicKey } = useFretboardShape();
  const {
    paint,
    hoverNoteId: activeHoverNoteId,
    lockedNoteIds: activeLockedNoteIds,
  } = useFretboardMarks();

  const activeNoteIds = useMemo(() => {
    const ids = new Set<string>(activeLockedNoteIds);
    if (activeHoverNoteId) ids.add(activeHoverNoteId);
    return ids;
  }, [activeHoverNoteId, activeLockedNoteIds]);

  const context = useMemo<NoteLayerContext>(
    () => ({
      isPlaying,
      showIntervals,
      editable,
      shapeHidden,
      musicKey,
    }),
    [isPlaying, showIntervals, editable, shapeHidden, musicKey],
  );

  return { context, paint, range, activeNoteIds };
};
