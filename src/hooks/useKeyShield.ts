import { type RefObject, useEffect } from "react";

import { shieldKeys } from "@/ui";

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
