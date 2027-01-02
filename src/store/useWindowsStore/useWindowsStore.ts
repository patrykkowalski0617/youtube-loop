import { useStore } from "zustand";

import { type WindowsState, windowsStore } from "../windows";

export const useWindowsStore = <T>(selector: (state: WindowsState) => T): T =>
  useStore(windowsStore, selector);
