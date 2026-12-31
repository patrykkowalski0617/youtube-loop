interface StubbedQuery {
  matches: boolean;
  listeners: Set<() => void>;
}

export interface MatchMediaStub {
  set: (query: string, matches: boolean) => void;
  queries: () => string[];
  listenerCount: () => number;
  restore: () => void;
}

export const stubMatchMedia = (
  initial: Record<string, boolean> = {},
): MatchMediaStub => {
  const original = window.matchMedia;
  const stubbed = new Map<string, StubbedQuery>();

  const queryFor = (query: string): StubbedQuery => {
    const existing = stubbed.get(query);
    if (existing) return existing;

    const created: StubbedQuery = {
      matches: initial[query] ?? false,
      listeners: new Set(),
    };
    stubbed.set(query, created);
    return created;
  };

  window.matchMedia = ((query: string) => {
    const entry = queryFor(query);

    return {
      get matches() {
        return entry.matches;
      },
      media: query,
      onchange: null,
      addEventListener: (
        _type: string,
        listener: () => void,
        options?: { signal?: AbortSignal },
      ) => {
        entry.listeners.add(listener);
        options?.signal?.addEventListener("abort", () =>
          entry.listeners.delete(listener),
        );
      },
      removeEventListener: (_type: string, listener: () => void) =>
        entry.listeners.delete(listener),
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    };
  }) as unknown as typeof window.matchMedia;

  return {
    set: (query, matches) => {
      const entry = queryFor(query);
      entry.matches = matches;
      entry.listeners.forEach((listener) => listener());
    },
    queries: () => [...stubbed.keys()],
    listenerCount: () =>
      [...stubbed.values()].reduce(
        (total, entry) => total + entry.listeners.size,
        0,
      ),
    restore: () => {
      window.matchMedia = original;
    },
  };
};
