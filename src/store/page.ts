import { createStore } from "zustand/vanilla";

const page = createStore<{ revision: number }>()(() => ({ revision: 0 }));

export function notePageChanged(): void {
  page.setState((s) => ({ revision: s.revision + 1 }));
}

export function watchPage(listener: () => void): () => void {
  return page.subscribe(() => {
    listener();
  });
}
