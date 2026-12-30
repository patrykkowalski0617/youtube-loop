import { createStore } from "zustand/vanilla";

import { WINDOW_IDS, type WindowId } from "@/core";

export interface WindowStackState {
  order: readonly WindowId[];
  swept: readonly WindowId[];
}

export const windowStackStore = createStore<WindowStackState>()(() => ({
  order: WINDOW_IDS,
  swept: [],
}));

export function raiseWindow(id: WindowId): void {
  const { order } = windowStackStore.getState();
  if (order.at(-1) === id) return;
  windowStackStore.setState({ order: [...order.filter((other) => other !== id), id] });
}

export function rememberSwept(swept: readonly WindowId[]): void {
  windowStackStore.setState({ swept });
}
