import { createContext, useContext } from "react";

import type { ChordDialView } from "../types";

export const ChordDialViewContext = createContext<ChordDialView | null>(null);

export const useChordDialView = (): ChordDialView => {
  const view = useContext(ChordDialViewContext);
  if (!view)
    throw new Error("This part of the chord dial is outside a ChordDial.");
  return view;
};
