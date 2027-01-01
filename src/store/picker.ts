import { createStore } from "zustand/vanilla";

import { type FretboardState } from "@/core";

export interface PickerState {
  openPointId: string | null;
  preview: FretboardState | null;
}

export const pickerStore = createStore<PickerState>()(() => ({ openPointId: null, preview: null }));

export function openPicker(pointId: string): void {
  pickerStore.setState({ openPointId: pointId, preview: null });
}

export function closePicker(): void {
  pickerStore.setState({ openPointId: null, preview: null });
}

export function previewState(preview: FretboardState | null): void {
  pickerStore.setState({ preview });
}
