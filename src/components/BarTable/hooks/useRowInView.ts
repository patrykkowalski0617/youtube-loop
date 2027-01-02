import { type RefObject, useLayoutEffect } from "react";

export function useRowInView(ref: RefObject<HTMLElement | null>, row: number): void {
  useLayoutEffect(() => {
    const list = ref.current;
    const shown = list?.children[row];
    if (!list || !(shown instanceof HTMLElement)) return;
    const following = list.children[row + 1] ?? shown;
    const top = shown.offsetTop - list.offsetTop;
    const isAbove = top < list.scrollTop;
    const isBelow = following.getBoundingClientRect().bottom > list.getBoundingClientRect().bottom;
    if (isAbove || isBelow) list.scrollTop = top;
  }, [ref, row]);
}
