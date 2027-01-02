import { createElement, type ReactNode } from "react";

import { readDial } from "#components/ChordDial/helpers";
import { ChordDialViewContext } from "#components/ChordDial/hooks";
import type { ChordDialView, DialChord } from "#components/ChordDial/types";
import type { DiatonicMode } from "#utils";

export const chordDialHarness = (
  mode: DiatonicMode = "ionian",
  chord: DialChord | null = null,
  changes: Partial<ChordDialView> = {},
) => {
  const view: ChordDialView = {
    ...readDial("C", mode, chord),
    playing: false,
    certain: true,
    plateShape: "round",
    chipRole: "glow",
    onFaceGrab: undefined,
    ...changes,
  };
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(ChordDialViewContext.Provider, { value: view }, children);
  return { view, wrapper };
};
