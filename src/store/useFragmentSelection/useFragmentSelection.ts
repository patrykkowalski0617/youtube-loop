import { useStore } from "zustand";

import { type FragmentSelection, fragmentSelectionStore } from "../fragmentSelection";

export const useFragmentSelection = <T>(selector: (state: FragmentSelection) => T): T =>
  useStore(fragmentSelectionStore, selector);
