import { subscribeWithSelector } from "zustand/middleware";
import { createStore } from "zustand/vanilla";

import type { PlayingNote } from "../types";

const SILENT: PlayingNote = { coordinate: null, tone: null };

export interface FretboardControllerState {
  playing: PlayingNote;
  play: (note: PlayingNote) => void;
}

export const createFretboardController = () =>
  createStore<FretboardControllerState>()(
    subscribeWithSelector((set) => ({
      playing: SILENT,
      play: (playing) => {
        set({ playing });
      },
    })),
  );

export type FretboardController = ReturnType<typeof createFretboardController>;
