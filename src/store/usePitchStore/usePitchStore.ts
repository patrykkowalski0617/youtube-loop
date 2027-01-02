import { useStore } from "zustand";

import { type PitchState, pitchStore } from "../pitch";

export function usePitchStore<T>(selector: (state: PitchState) => T): T {
  return useStore(pitchStore, selector);
}
