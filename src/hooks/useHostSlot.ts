import { useLayoutEffect, useMemo } from "react";

const SLOT_CLASS = "ytloop-slot";

export function useHostSlot(host: Element | null): HTMLElement | null {
  const slot = useMemo(() => {
    if (!host) return null;
    const node = document.createElement("span");
    node.className = SLOT_CLASS;
    return node;
  }, [host]);
  useLayoutEffect(() => {
    if (!host || !slot) return;
    host.insertBefore(slot, host.firstChild);
    return () => {
      slot.remove();
    };
  }, [host, slot]);
  return slot;
}
