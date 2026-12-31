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
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(follow);
    if (ref.current) observer?.observe(ref.current);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", follow);
    };
  }, [ref, settle]);
}
