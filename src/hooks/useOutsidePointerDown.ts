import { type RefObject, useEffect } from "react";

const OUTSIDE_EVENT = "pointerdown";

export function useOutsidePointerDown(
  inside: RefObject<Element | null>[],
  onOutside: () => void,
): void {
  useEffect(() => {
    const listener = (e: Event): void => {
      const { target } = e;
      if (!(target instanceof Node)) return;
      if (inside.some((ref) => ref.current?.contains(target))) return;
      onOutside();
    };
    document.addEventListener(OUTSIDE_EVENT, listener, true);
    return () => {
      document.removeEventListener(OUTSIDE_EVENT, listener, true);
    };
  }, [inside, onOutside]);
}
