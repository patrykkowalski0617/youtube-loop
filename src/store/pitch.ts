import { createStore } from "zustand/vanilla";

export interface PitchState {
  noteId: string | null;
}

export const pitchStore = createStore<PitchState>()(() => ({ noteId: null }));

export function hoverPitch(noteId: string | null): void {
  pitchStore.setState({ noteId });
}
