import { createStore } from "zustand/vanilla";

import { type SyncState } from "../sync";

const account = createStore<{ state: SyncState | null }>()(() => ({ state: null }));

export const accountState = (): SyncState | null => account.getState().state;

export function setAccountState(state: SyncState): void {
  account.setState({ state });
}

export function watchAccountState(listener: () => void): () => void {
  return account.subscribe(() => {
    listener();
  });
}
