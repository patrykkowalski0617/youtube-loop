import { vi } from "vitest";

export interface ResizeWatch {
  watched: Set<Element>;
  resize: () => void;
}

export function stubResizeObserver(): ResizeWatch {
  const callbacks = new Set<() => void>();
  const watched = new Set<Element>();

  class FakeResizeObserver {
    private readonly nodes: Element[] = [];
    private readonly callback: () => void;
    constructor(callback: () => void) {
      this.callback = callback;
    }
    observe(node: Element): void {
      callbacks.add(this.callback);
      this.nodes.push(node);
      watched.add(node);
    }
    disconnect(): void {
      for (const node of this.nodes) watched.delete(node);
      callbacks.delete(this.callback);
    }
  }

  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  return {
    watched,
    resize: () => {
      for (const callback of callbacks) callback();
    },
  };
}
