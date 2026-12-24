import { useStore } from "zustand";

import { type DrawerState, drawerStore } from "../drawer";

export const useDrawerStore = <T>(selector: (state: DrawerState) => T): T =>
  useStore(drawerStore, selector);
