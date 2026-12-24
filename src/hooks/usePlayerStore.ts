import { useStore } from "zustand";

import { type PlayerState, playerStore } from "@/player";

export const usePlayerStore = <T>(selector: (state: PlayerState) => T): T =>
  useStore(playerStore, selector);
