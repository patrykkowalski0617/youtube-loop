import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";

import type { ChordDialEvents } from "../types";

export type ChordDialEventsApi = Required<ChordDialEvents>;

const SILENT: ChordDialEventsApi = {
  onChordPick: () => {},
  onChordPreview: () => {},
  onModeChange: () => {},
  onFaceGrab: () => {},
};

export const ChordDialEventsContext = createContext<ChordDialEventsApi>(SILENT);

export const useChordDialEvents = (): ChordDialEventsApi =>
  useContext(ChordDialEventsContext);

export const useChordDialEventsValue = (
  events: ChordDialEvents = {},
): ChordDialEventsApi => {
  const latest = useRef(events);
  useLayoutEffect(() => {
    latest.current = events;
  });

  return useMemo<ChordDialEventsApi>(
    () => ({
      onChordPick: (pick) => latest.current.onChordPick?.(pick),
      onChordPreview: (pick) => latest.current.onChordPreview?.(pick),
      onModeChange: (mode) => latest.current.onModeChange?.(mode),
      onFaceGrab: (event) => latest.current.onFaceGrab?.(event),
    }),
    [],
  );
};
