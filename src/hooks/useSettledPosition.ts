import { type RefObject, useEffect, useLayoutEffect } from "react";

export function useSettledPosition(
  ref: RefObject<HTMLElement | null>,
  visible: boolean,
  settle: (node: HTMLElement) => void,
): void {
  useLayoutEffect(() => {
    if (ref.current && visible) settle(ref.current);
  }, [ref, visible, settle]);
  useEffect(() => {
    const follow = (): void => {
      if (ref.current) settle(ref.current);
    };
    window.addEventListener("resize", follow);
    return () => {
      window.removeEventListener("resize", follow);
    };
  }, [ref, settle]);
}
