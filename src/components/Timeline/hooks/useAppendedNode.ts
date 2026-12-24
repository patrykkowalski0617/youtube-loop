import { useLayoutEffect, useMemo } from "react";

export function useAppendedNode(host: Element | null, id: string): HTMLElement | null {
  const node = useMemo(() => {
    if (!host) return null;
    const created = document.createElement("div");
    created.id = id;
    return created;
  }, [host, id]);
  useLayoutEffect(() => {
    if (!host || !node) return;
    host.appendChild(node);
    return () => {
      node.remove();
    };
  }, [host, node]);
  return node;
}
