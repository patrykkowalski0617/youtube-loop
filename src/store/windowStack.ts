import { createStore } from "zustand/vanilla";

import { WINDOW_IDS, type WindowId } from "@/core";

export interface WindowStackState {
  order: readonly WindowId[];
}

export const windowStackStore = createStore<WindowStackState>()(() => ({
  order: [...WINDOW_IDS],
}));

export function raiseWindow(id: WindowId): void {
  const { order } = windowStackStore.getState();
  if (order.at(-1) === id) return;
  windowStackStore.setState({ order: [...order.filter((other) => other !== id), id] });
}
