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
  hoverNoteId: string | null;
}

export const useNoteLayer = (): NoteLayerState => {
  const { shown: range } = useFretboardRange();
  const { showIntervals, isPlaying, editable, shapeHidden } =
    useFretboardDisplay();
  const { unifiedMusicKeysDataKey: musicKey } = useFretboardShape();
  const {
    paint,
    hoverNoteId,
    lockedNoteIds,
  } = useFretboardMarks();

  const activeNoteIds = useMemo(
    () => new Set<string>(lockedNoteIds),
    [lockedNoteIds],
  );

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

  return { context, paint, range, activeNoteIds, hoverNoteId };
};
