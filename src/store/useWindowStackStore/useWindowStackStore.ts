import { useStore } from "zustand";

import { type WindowStackState, windowStackStore } from "../windowStack";

export const useWindowStackStore = <T>(selector: (state: WindowStackState) => T): T =>
  useStore(windowStackStore, selector);
