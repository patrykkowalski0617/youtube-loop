import { createStore } from "zustand/vanilla";

import { type FretboardState } from "@/core";

export type PickerKind = "chord" | "shape";

export interface PickerState {
  open: { kind: PickerKind; pointId: string } | null;
  preview: FretboardState | null;
}

export const pickerStore = createStore<PickerState>()(() => ({ open: null, preview: null }));

export function openPicker(kind: PickerKind, pointId: string): void {
  pickerStore.setState({ open: { kind, pointId }, preview: null });
}

export function closePicker(): void {
  pickerStore.setState({ open: null, preview: null });
}

export function previewState(preview: FretboardState | null): void {
  pickerStore.setState({ preview });
}
