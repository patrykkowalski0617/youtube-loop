import { useStore } from "zustand";

import { type PickerState, pickerStore } from "../picker";

export function usePickerStore<T>(selector: (state: PickerState) => T): T {
  return useStore(pickerStore, selector);
}
