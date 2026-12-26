import { type RefObject, useEffect } from "react";

const OUTSIDE_EVENT = "pointerdown";

export function useOutsidePointerDown(
  inside: RefObject<Element | null>[],
  onOutside: () => void,
): void {
  useEffect(() => {
    const listener = (e: Event): void => {
      const path = e.composedPath();
      if (inside.some((ref) => ref.current && path.includes(ref.current))) return;
      onOutside();
    };
    document.addEventListener(OUTSIDE_EVENT, listener, true);
    return () => {
      document.removeEventListener(OUTSIDE_EVENT, listener, true);
    };
  }, [inside, onOutside]);
}
