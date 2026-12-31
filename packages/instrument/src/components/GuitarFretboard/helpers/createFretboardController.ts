import { subscribeWithSelector } from "zustand/middleware";
import { createStore } from "zustand/vanilla";

import type { NoteBufferPayload, PlayingNote } from "../types";

const EMPTY: ReadonlySet<string> = new Set();

const EMPTY_NOTE_BUFFER: NoteBufferPayload = {
  grid: [],
  paint: new Map(),
  hiddenKeys: EMPTY,
  baseChordKeys: EMPTY,
  playableChordKeys: EMPTY,
  duplicateNoteId: null,
};

const SILENT: PlayingNote = { coordinate: null, tone: null };

export interface FretboardControllerState {
  frontIsA: boolean;
  bufferA: NoteBufferPayload;
  bufferB: NoteBufferPayload;
  playing: PlayingNote;
  show: (payload: NoteBufferPayload) => void;
  prepare: (payload: NoteBufferPayload) => void;
  reveal: () => void;
  play: (note: PlayingNote) => void;
}

export const createFretboardController = () =>
  createStore<FretboardControllerState>()(
    subscribeWithSelector((set) => ({
      frontIsA: true,
      bufferA: EMPTY_NOTE_BUFFER,
      bufferB: EMPTY_NOTE_BUFFER,
      playing: SILENT,
      show: (payload) =>
        set((s) => (s.frontIsA ? { bufferA: payload } : { bufferB: payload })),
      prepare: (payload) =>
        set((s) => (s.frontIsA ? { bufferB: payload } : { bufferA: payload })),
      reveal: () => set((s) => ({ frontIsA: !s.frontIsA })),
      play: (playing) => set({ playing }),
    })),
  );

export type FretboardController = ReturnType<typeof createFretboardController>;
