let anchor: Element | null = null;

export function registerPickerAnchor(node: Element | null): () => void {
  anchor = node;
  return () => {
    if (anchor === node) anchor = null;
  };
}

export const pickerAnchorBottom = (): number | null =>
  anchor?.getBoundingClientRect().bottom ?? null;
