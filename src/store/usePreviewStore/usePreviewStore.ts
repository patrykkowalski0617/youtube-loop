import { useStore } from "zustand";

import { type PreviewState, previewStore } from "../preview";

export function usePreviewStore<T>(selector: (state: PreviewState) => T): T {
  return useStore(previewStore, selector);
}
