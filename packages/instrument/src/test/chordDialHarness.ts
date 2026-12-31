import { createElement, type ReactNode } from "react";

import {
  ChordDialEventsContext,
  ChordDialStoreContext,
  ChordDialViewContext,
  type ChordDialEventsApi,
} from "#components/ChordDial/hooks";
import { createChordDialStore } from "#components/ChordDial/chordDialStore";
import type { ChordDialView } from "#components/ChordDial";

const DEFAULT_VIEW: ChordDialView = {
  musicKey: "C",
  mode: "ionian",
  showDiatonicModes: false,
  faceGrabbable: false,
  plateShape: "round",
  chipRole: "glow",
  selectedChord: null,
};

const silentEvents = (): ChordDialEventsApi => ({
  onChordPick: () => {},
  onChordPreview: () => {},
  onModeChange: () => {},
  onFaceGrab: () => {},
});

export const chordDialHarness = (
  overrides: Partial<ChordDialView> = {},
  events: ChordDialEventsApi = silentEvents(),
) => {
  const store = createChordDialStore();
  const view = { ...DEFAULT_VIEW, ...overrides };
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(
      ChordDialStoreContext.Provider,
      { value: store },
      createElement(
        ChordDialViewContext.Provider,
        { value: view },
        createElement(
          ChordDialEventsContext.Provider,
          { value: events },
          children,
        ),
      ),
    );
  return { store, wrapper };
};
