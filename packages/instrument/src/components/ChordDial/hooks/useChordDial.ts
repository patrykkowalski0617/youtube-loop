import { createContext, useContext } from "react";
import { useStore } from "zustand";

import type { ChordDialState, ChordDialStore } from "../chordDialStore";

export const ChordDialStoreContext = createContext<ChordDialStore | null>(null);

export const useChordDialApi = (): ChordDialStore => {
  const store = useContext(ChordDialStoreContext);
  if (!store)
    throw new Error("This part of the chord dial is outside a ChordDial.");
  return store;
};

export const useChordDial = <T>(selector: (state: ChordDialState) => T): T =>
  useStore(useChordDialApi(), selector);
