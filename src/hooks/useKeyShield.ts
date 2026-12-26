import { type RefObject, useEffect } from "react";

const SHIELDED_EVENTS = ["keydown", "keyup", "keypress"] as const;

/** @internal */
export function shieldKeys(field: HTMLElement, onKeyDown?: (e: KeyboardEvent) => void): () => void {
  const shield = (e: Event): void => {
    if (e.composedPath()[0] !== field) return;
    e.stopImmediatePropagation();
    if (e.type === "keydown" && e instanceof KeyboardEvent) onKeyDown?.(e);
  };
  for (const type of SHIELDED_EVENTS) window.addEventListener(type, shield, true);
  return () => {
    for (const type of SHIELDED_EVENTS) window.removeEventListener(type, shield, true);
  };
}

export function useKeyShield(
  field: RefObject<HTMLElement | null>,
  onKeyDown?: (e: KeyboardEvent) => void,
): void {
  useEffect(() => {
    const node = field.current;
    if (!node) return;
    return shieldKeys(node, onKeyDown);
  }, [field, onKeyDown]);
}
