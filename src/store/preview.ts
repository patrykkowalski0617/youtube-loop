import { createStore } from "zustand/vanilla";

import { type FretboardState } from "@/core";

export interface PreviewState {
  preview: FretboardState | null;
}

export const previewStore = createStore<PreviewState>()(() => ({ preview: null }));

export function previewState(preview: FretboardState | null): void {
  previewStore.setState({ preview });
}
