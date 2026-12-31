import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";

import type { FretboardEvents } from "../types";

export type FretboardEventsApi = Required<FretboardEvents>;

const SILENT: FretboardEventsApi = {
  onRangeChange: () => {},
  onMaxSpanChange: () => {},
  onVisibleStringsChange: () => {},
  onNoteHover: () => {},
  onNotePress: () => {},
  onNoteToggle: () => {},
  onTargetToggle: () => {},
  onPositionPress: () => {},
  onShapePick: () => {},
};

export const FretboardEventsContext = createContext<FretboardEventsApi>(SILENT);

export const useFretboardEvents = (): FretboardEventsApi =>
  useContext(FretboardEventsContext);

export const useFretboardEventsValue = (
  events: FretboardEvents = {},
): FretboardEventsApi => {
  const latest = useRef(events);
  useLayoutEffect(() => {
    latest.current = events;
  });

  return useMemo<FretboardEventsApi>(
    () => ({
      onRangeChange: (range, cause) =>
        latest.current.onRangeChange?.(range, cause),
      onMaxSpanChange: (maxSpan) => latest.current.onMaxSpanChange?.(maxSpan),
      onVisibleStringsChange: (strings) =>
        latest.current.onVisibleStringsChange?.(strings),
      onNoteHover: (noteId) => latest.current.onNoteHover?.(noteId),
      onNotePress: (note) => latest.current.onNotePress?.(note),
      onNoteToggle: (note, action) =>
        latest.current.onNoteToggle?.(note, action),
      onTargetToggle: (note) => latest.current.onTargetToggle?.(note),
      onPositionPress: (start) => latest.current.onPositionPress?.(start),
      onShapePick: (pick) => latest.current.onShapePick?.(pick),
    }),
    [],
  );
};
